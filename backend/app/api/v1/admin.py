import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.db import get_db
from app.core.security import require_role, get_current_user
from app.models.database import (
    User, UserRole, SeniorProfile, StudentProfile, VerificationStatus, 
    Company, Resume, ContentReport, CollegeConfig, Skill, UserSkill
)
from app.schemas.pydantic_models import (
    AdminSeniorVerifyRequest, AdminCollegeConfigUpdate, AdminAnalytics
)

router = APIRouter(prefix="/admin", tags=["Admin Portal & Moderation"])

@router.get("/analytics", response_model=AdminAnalytics)
def get_admin_analytics(
    current_user: User = Depends(require_role([UserRole.ADMIN])), 
    db: Session = Depends(get_db)
):
    total_students = db.query(StudentProfile).count()
    total_seniors = db.query(SeniorProfile).count()
    verified_seniors = db.query(SeniorProfile).filter(SeniorProfile.verification_status == VerificationStatus.VERIFIED.value).count()
    pending_verifications = db.query(SeniorProfile).filter(SeniorProfile.verification_status == VerificationStatus.PENDING.value).count()
    total_companies = db.query(Company).count()
    total_resumes = db.query(Resume).count()

    most_searched = [
        {"name": "Amazon", "searches": 142, "verified_seniors": db.query(SeniorProfile).filter(SeniorProfile.company_name.ilike("Amazon"), SeniorProfile.verification_status == "VERIFIED").count()},
        {"name": "Microsoft", "searches": 118, "verified_seniors": db.query(SeniorProfile).filter(SeniorProfile.company_name.ilike("Microsoft"), SeniorProfile.verification_status == "VERIFIED").count()},
        {"name": "Google", "searches": 95, "verified_seniors": db.query(SeniorProfile).filter(SeniorProfile.company_name.ilike("Google"), SeniorProfile.verification_status == "VERIFIED").count()},
        {"name": "TCS Digital", "searches": 88, "verified_seniors": db.query(SeniorProfile).filter(SeniorProfile.company_name.ilike("TCS%"), SeniorProfile.verification_status == "VERIFIED").count()}
    ]

    top_skills = [
        {"skill": "DSA", "demand_count": 85},
        {"skill": "Python", "demand_count": 72},
        {"skill": "SQL", "demand_count": 68},
        {"skill": "React", "demand_count": 59},
        {"skill": "AWS", "demand_count": 47}
    ]

    return {
        "total_students": total_students,
        "total_seniors": total_seniors,
        "verified_seniors": verified_seniors,
        "pending_verifications": pending_verifications,
        "total_companies": total_companies,
        "total_resumes": total_resumes,
        "most_searched_companies": most_searched,
        "top_skills_in_demand": top_skills
    }

@router.get("/seniors/pending")
def get_pending_seniors(
    current_user: User = Depends(require_role([UserRole.ADMIN])), 
    db: Session = Depends(get_db)
):
    pending = db.query(SeniorProfile).filter(SeniorProfile.verification_status == VerificationStatus.PENDING.value).all()
    out = []
    for s in pending:
        out.append({
            "id": s.id,
            "user_id": s.user_id,
            "name": s.name,
            "branch": s.branch,
            "grad_year": s.grad_year,
            "company_name": s.company_name,
            "role": s.role,
            "placement_year": s.placement_year,
            "ctc_offered": s.ctc_offered,
            "created_at": s.created_at.isoformat() if s.created_at else None
        })
    return out

@router.post("/seniors/{senior_id}/verify")
def verify_senior_profile(
    senior_id: int,
    req: AdminSeniorVerifyRequest,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    senior = db.query(SeniorProfile).filter(SeniorProfile.id == senior_id).first()
    if not senior:
        raise HTTPException(status_code=404, detail="Senior profile not found")

    status_val = req.verification_status.upper()
    if status_val not in [VerificationStatus.VERIFIED.value, VerificationStatus.REJECTED.value]:
        raise HTTPException(status_code=400, detail="Invalid verification status")

    senior.verification_status = status_val
    senior.verified_by_id = current_user.id
    senior.verification_notes = req.notes

    # Ensure company exists
    comp_clean = senior.company_name.strip()
    existing_comp = db.query(Company).filter(Company.name.ilike(comp_clean)).first()
    if not existing_comp and comp_clean:
        db.add(Company(name=comp_clean, industry="Technology"))

    db.commit()
    return {"message": f"Senior profile verification status updated to {status_val}"}

@router.get("/users")
def get_all_users(
    role: Optional[str] = Query(None),
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    query = db.query(User)
    if role:
        query = query.filter(User.role == role)
    
    users = query.all()
    results = []
    for u in users:
        name = "N/A"
        if u.student_profile: name = u.student_profile.name
        elif u.senior_profile: name = u.senior_profile.name

        results.append({
            "id": u.id,
            "email": u.email,
            "role": u.role,
            "name": name,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat() if u.created_at else None
        })
    return results

@router.put("/users/{user_id}/toggle-active")
def toggle_user_active(
    user_id: int,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    u.is_active = not u.is_active
    db.commit()
    return {"message": f"User status set to {'active' if u.is_active else 'deactivated'}"}

@router.get("/config")
def get_college_config(current_user: User = Depends(require_role([UserRole.ADMIN])), db: Session = Depends(get_db)):
    cfg = db.query(CollegeConfig).first()
    if not cfg:
        cfg = CollegeConfig(domain="college.edu", college_name="Institute of Technology & Engineering", allow_any_domain=False)
        db.add(cfg)
        db.commit()
        db.refresh(cfg)
    return {
        "id": cfg.id,
        "domain": cfg.domain,
        "college_name": cfg.college_name,
        "allow_any_domain": cfg.allow_any_domain
    }

@router.put("/config")
def update_college_config(
    data: AdminCollegeConfigUpdate,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    cfg = db.query(CollegeConfig).first()
    if not cfg:
        cfg = CollegeConfig()
        db.add(cfg)
    
    cfg.domain = data.domain.strip().lower()
    cfg.college_name = data.college_name.strip()
    cfg.allow_any_domain = data.allow_any_domain

    db.commit()
    return {"message": "College configuration updated successfully"}
