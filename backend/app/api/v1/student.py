import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.db import get_db
from app.core.security import get_current_user, require_role
from app.models.database import User, UserRole, StudentProfile, Skill, UserSkill, Project, Internship, Certification, Resume
from app.schemas.pydantic_models import (
    StudentProfileCreateUpdate, StudentProfileOut, UserSkillCreate, 
    ProjectCreateUpdate, InternshipCreateUpdate, CertificationCreateUpdate
)

router = APIRouter(prefix="/student", tags=["Student Profile"])

@router.get("/profile", response_model=StudentProfileOut)
def get_student_profile(current_user: User = Depends(require_role([UserRole.STUDENT])), db: Session = Depends(get_db)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Student profile not found")

    skills_out = []
    for us in current_user.skills:
        skills_out.append({
            "id": us.id,
            "skill_id": us.skill_id,
            "skill_name": us.skill.name if us.skill else "Unknown",
            "category": us.skill.category if us.skill else "Language",
            "proficiency_level": us.proficiency_level
        })

    projects_out = []
    for p in current_user.projects:
        techs = json.loads(p.technologies) if p.technologies else []
        projects_out.append({
            "id": p.id,
            "title": p.title,
            "description": p.description,
            "technologies": techs,
            "github_url": p.github_url,
            "project_type": p.project_type
        })

    internships_out = []
    for i in current_user.internships:
        internships_out.append({
            "id": i.id,
            "organization": i.organization,
            "role": i.role,
            "duration_months": i.duration_months,
            "description": i.description
        })

    certs_out = []
    for c in current_user.certifications:
        certs_out.append({
            "id": c.id,
            "name": c.name,
            "issuing_org": c.issuing_org,
            "issue_date": c.issue_date,
            "credential_url": c.credential_url
        })

    target_comps = json.loads(profile.target_companies) if profile.target_companies else []
    has_res = db.query(Resume).filter(Resume.user_id == current_user.id).first() is not None

    return {
        "id": profile.id,
        "user_id": profile.user_id,
        "name": profile.name,
        "branch": profile.branch,
        "grad_year": profile.grad_year,
        "cgpa": profile.cgpa,
        "target_role": profile.target_role,
        "target_companies": target_comps,
        "bio": profile.bio,
        "skills": skills_out,
        "projects": projects_out,
        "internships": internships_out,
        "certifications": certs_out,
        "has_resume": has_res
    }

@router.put("/profile")
def update_student_profile(
    data: StudentProfileCreateUpdate, 
    current_user: User = Depends(require_role([UserRole.STUDENT])), 
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id, name=data.name, branch=data.branch, grad_year=data.grad_year)
        db.add(profile)

    profile.name = data.name
    profile.branch = data.branch
    profile.grad_year = data.grad_year
    profile.cgpa = data.cgpa
    profile.target_role = data.target_role
    profile.target_companies = json.dumps(data.target_companies) if data.target_companies else json.dumps([])
    profile.bio = data.bio

    db.commit()
    return {"message": "Profile updated successfully"}

@router.post("/skills")
def add_skill(skill_in: UserSkillCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Check or create skill in global table
    skill_name_clean = skill_in.skill_name.strip()
    skill_obj = db.query(Skill).filter(Skill.name.ilike(skill_name_clean)).first()
    if not skill_obj:
        skill_obj = Skill(name=skill_name_clean, category=skill_in.category)
        db.add(skill_obj)
        db.flush()

    # Check if already added
    existing = db.query(UserSkill).filter(UserSkill.user_id == current_user.id, UserSkill.skill_id == skill_obj.id).first()
    if existing:
        existing.proficiency_level = skill_in.proficiency_level
    else:
        us = UserSkill(user_id=current_user.id, skill_id=skill_obj.id, proficiency_level=skill_in.proficiency_level)
        db.add(us)

    db.commit()
    return {"message": "Skill added successfully"}

@router.delete("/skills/{user_skill_id}")
def delete_skill(user_skill_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    us = db.query(UserSkill).filter(UserSkill.id == user_skill_id, UserSkill.user_id == current_user.id).first()
    if not us:
        raise HTTPException(status_code=404, detail="Skill not found")
    db.delete(us)
    db.commit()
    return {"message": "Skill deleted"}

@router.post("/projects")
def add_project(data: ProjectCreateUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    proj = Project(
        user_id=current_user.id,
        title=data.title,
        description=data.description,
        technologies=json.dumps(data.technologies),
        github_url=data.github_url,
        project_type=data.project_type
    )
    db.add(proj)
    db.commit()
    return {"message": "Project added successfully"}

@router.delete("/projects/{project_id}")
def delete_project(project_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    proj = db.query(Project).filter(Project.id == project_id, Project.user_id == current_user.id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(proj)
    db.commit()
    return {"message": "Project deleted"}

@router.post("/internships")
def add_internship(data: InternshipCreateUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    intern = Internship(
        user_id=current_user.id,
        organization=data.organization,
        role=data.role,
        duration_months=data.duration_months,
        description=data.description
    )
    db.add(intern)
    db.commit()
    return {"message": "Internship added"}

@router.delete("/internships/{internship_id}")
def delete_internship(internship_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    intern = db.query(Internship).filter(Internship.id == internship_id, Internship.user_id == current_user.id).first()
    if not intern:
        raise HTTPException(status_code=404, detail="Internship not found")
    db.delete(intern)
    db.commit()
    return {"message": "Internship deleted"}
