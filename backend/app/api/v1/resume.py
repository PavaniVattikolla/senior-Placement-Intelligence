import os
import json
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.db import get_db
from app.core.security import get_current_user
from app.models.database import User, Resume, ResumeVersion, UserSkill, Skill
from app.services.ai_parser import ResumeParser
from app.services.pii_redactor import PIIRedactor
from app.services.skill_normalizer import SkillNormalizer

router = APIRouter(prefix="/resumes", tags=["Resume Parser & Upload"])

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 # 10 MB limit

@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # 1. Validate File Extension
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file extension '{ext}'. Only PDF and DOCX documents are permitted."
        )

    # 2. Read File Bytes & Validate Size
    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds the 10 MB limit."
        )

    # 3. Save File to disk safely
    unique_filename = f"{current_user.id}_{uuid.uuid4().hex[:8]}{ext}"
    saved_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    
    with open(saved_path, "wb") as f:
        f.write(file_bytes)

    # 4. Parse Resume using AI NLP Parser
    parsed_data = ResumeParser.parse_resume(saved_path)

    # 5. Populate user's detected skills normalized
    detected_skills = parsed_data.get("all_skills", [])
    for sk in detected_skills:
        skill_clean = SkillNormalizer.normalize_skill(sk)
        skill_obj = db.query(Skill).filter(Skill.name.ilike(skill_clean)).first()
        if not skill_obj:
            skill_obj = Skill(name=skill_clean, category="Language")
            db.add(skill_obj)
            db.flush()

        existing_us = db.query(UserSkill).filter(UserSkill.user_id == current_user.id, UserSkill.skill_id == skill_obj.id).first()
        if not existing_us:
            db.add(UserSkill(user_id=current_user.id, skill_id=skill_obj.id, proficiency_level="Intermediate"))

    # 6. Resume Versioning: Deactivate prior versions & record new version
    db.query(ResumeVersion).filter(ResumeVersion.user_id == current_user.id).update({"is_active": False})
    
    prev_version_count = db.query(ResumeVersion).filter(ResumeVersion.user_id == current_user.id).count()
    new_version_num = prev_version_count + 1

    version_rec = ResumeVersion(
        user_id=current_user.id,
        version_number=new_version_num,
        file_name=file.filename,
        file_path=saved_path,
        parsed_data=json.dumps(parsed_data),
        is_active=True
    )
    db.add(version_rec)

    # Update primary active resume
    existing_resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    if existing_resume:
        existing_resume.file_name = file.filename
        existing_resume.file_path = saved_path
        existing_resume.parsed_data = json.dumps(parsed_data)
    else:
        new_resume = Resume(
            user_id=current_user.id,
            file_name=file.filename,
            file_path=saved_path,
            parsed_data=json.dumps(parsed_data)
        )
        db.add(new_resume)

    db.commit()

    return {
        "message": "Resume uploaded, versioned, and PII-sanitized successfully",
        "version_number": new_version_num,
        "file_name": file.filename,
        "parsed_skills_count": len(detected_skills),
        "extracted_skills": parsed_data.get("skills", {}),
        "word_count": parsed_data.get("word_count", 0)
    }

@router.get("/versions")
def get_resume_versions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    versions = db.query(ResumeVersion).filter(
        ResumeVersion.user_id == current_user.id
    ).order_by(ResumeVersion.version_number.desc()).all()

    out = []
    for v in versions:
        out.append({
            "id": v.id,
            "version_number": v.version_number,
            "file_name": v.file_name,
            "is_active": v.is_active,
            "uploaded_at": v.uploaded_at.isoformat()
        })
    return out

@router.post("/versions/{version_id}/activate")
def activate_resume_version(version_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ver = db.query(ResumeVersion).filter(ResumeVersion.id == version_id, ResumeVersion.user_id == current_user.id).first()
    if not ver:
        raise HTTPException(status_code=404, detail="Resume version not found")

    db.query(ResumeVersion).filter(ResumeVersion.user_id == current_user.id).update({"is_active": False})
    ver.is_active = True

    # Update or restore active primary resume
    existing_resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    if existing_resume:
        existing_resume.file_name = ver.file_name
        existing_resume.file_path = ver.file_path
        existing_resume.parsed_data = ver.parsed_data
    else:
        db.add(Resume(
            user_id=current_user.id,
            file_name=ver.file_name,
            file_path=ver.file_path,
            parsed_data=ver.parsed_data
        ))

    db.commit()
    return {"message": f"Resume version {ver.version_number} is now active."}

@router.get("/download/{version_id}")
def download_resume(version_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Protected file download endpoint ensuring secure access to resume files."""
    ver = db.query(ResumeVersion).filter(ResumeVersion.id == version_id, ResumeVersion.user_id == current_user.id).first()
    if not ver or not os.path.exists(ver.file_path):
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(ver.file_path, filename=ver.file_name)

@router.get("/me")
def get_my_resume(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    if not resume:
        return {"has_resume": False}

    parsed = json.loads(resume.parsed_data) if resume.parsed_data else {}
    redacted_text = parsed.get("raw_text_redacted", "")
    return {
        "has_resume": True,
        "file_name": resume.file_name,
        "uploaded_at": resume.uploaded_at.isoformat(),
        "parsed_skills": parsed.get("skills", {}),
        "all_skills": parsed.get("all_skills", []),
        "word_count": parsed.get("word_count", 0),
        "github_url": parsed.get("github_url"),
        "linkedin_url": parsed.get("linkedin_url"),
        "redacted_preview": redacted_text[:1500]
    }

@router.delete("/me")
def delete_my_resume(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="No resume uploaded")

    if os.path.exists(resume.file_path):
        try:
            os.remove(resume.file_path)
        except Exception:
            pass

    db.delete(resume)
    db.commit()
    return {"message": "Resume deleted successfully"}
