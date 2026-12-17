import json
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.db import get_db
from app.core.security import get_current_user, require_role
from app.models.database import (
    User, UserRole, SeniorProfile, SeniorJourney, PlacementExperience, 
    Resume, VerificationStatus, Company
)
from app.schemas.pydantic_models import (
    SeniorProfileCreateUpdate, SeniorProfileOut, SeniorJourneyYear,
    PlacementExperienceCreateUpdate, PrivacySettings
)

router = APIRouter(prefix="/senior", tags=["Senior & Alumni Profile"])

@router.get("/profile", response_model=SeniorProfileOut)
def get_senior_profile(current_user: User = Depends(require_role([UserRole.SENIOR])), db: Session = Depends(get_db)):
    profile = db.query(SeniorProfile).filter(SeniorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Senior profile not found")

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

    journeys_out = []
    for j in profile.journeys:
        journeys_out.append({
            "year_level": j.year_level,
            "skills_learned": json.loads(j.skills_learned) if j.skills_learned else [],
            "activities": json.loads(j.activities) if j.activities else [],
            "milestones": json.loads(j.milestones) if j.milestones else []
        })

    exp_out = None
    if profile.experience:
        exp_out = {
            "rounds_info": json.loads(profile.experience.rounds_info) if profile.experience.rounds_info else [],
            "prep_strategy": profile.experience.prep_strategy,
            "difficulties": profile.experience.difficulties,
            "advice_to_juniors": profile.experience.advice_to_juniors
        }

    priv_dict = json.loads(profile.privacy_settings) if profile.privacy_settings else {}
    privacy_obj = PrivacySettings(**priv_dict)
    has_res = db.query(Resume).filter(Resume.user_id == current_user.id).first() is not None

    return {
        "id": profile.id,
        "user_id": profile.user_id,
        "name": profile.name,
        "branch": profile.branch,
        "grad_year": profile.grad_year,
        "company_name": profile.company_name,
        "role": profile.role,
        "placement_year": profile.placement_year,
        "ctc_offered": profile.ctc_offered,
        "cgpa": profile.cgpa,
        "verification_status": profile.verification_status,
        "privacy_settings": privacy_obj,
        "skills": skills_out,
        "projects": projects_out,
        "internships": internships_out,
        "certifications": [],
        "journeys": journeys_out,
        "experience": exp_out,
        "has_resume": has_res
    }

@router.put("/profile")
def update_senior_profile(
    data: SeniorProfileCreateUpdate, 
    current_user: User = Depends(require_role([UserRole.SENIOR])), 
    db: Session = Depends(get_db)
):
    profile = db.query(SeniorProfile).filter(SeniorProfile.user_id == current_user.id).first()
    if not profile:
        profile = SeniorProfile(
            user_id=current_user.id, 
            name=data.name, 
            branch=data.branch, 
            grad_year=data.grad_year,
            company_name=data.company_name,
            role=data.role,
            placement_year=data.placement_year
        )
        db.add(profile)

    profile.name = data.name
    profile.branch = data.branch
    profile.grad_year = data.grad_year
    profile.company_name = data.company_name
    profile.role = data.role
    profile.placement_year = data.placement_year
    profile.ctc_offered = data.ctc_offered
    profile.cgpa = data.cgpa

    if data.privacy_settings:
        profile.privacy_settings = json.dumps(data.privacy_settings.dict())

    # Ensure company exists in database
    comp_clean = data.company_name.strip()
    existing_comp = db.query(Company).filter(Company.name.ilike(comp_clean)).first()
    if not existing_comp and comp_clean:
        db.add(Company(name=comp_clean, industry="Technology"))

    db.commit()
    return {"message": "Senior profile updated successfully"}

@router.post("/journey")
def save_career_journey(
    journeys: List[SeniorJourneyYear],
    current_user: User = Depends(require_role([UserRole.SENIOR])),
    db: Session = Depends(get_db)
):
    profile = db.query(SeniorProfile).filter(SeniorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Senior profile not found")

    # Clear existing journeys and insert updated ones
    db.query(SeniorJourney).filter(SeniorJourney.senior_id == profile.id).delete()

    for item in journeys:
        sj = SeniorJourney(
            senior_id=profile.id,
            year_level=item.year_level,
            skills_learned=json.dumps(item.skills_learned),
            activities=json.dumps(item.activities),
            milestones=json.dumps(item.milestones)
        )
        db.add(sj)

    db.commit()
    return {"message": "Career journey timeline updated successfully"}

@router.post("/experience")
def save_placement_experience(
    exp_in: PlacementExperienceCreateUpdate,
    current_user: User = Depends(require_role([UserRole.SENIOR])),
    db: Session = Depends(get_db)
):
    profile = db.query(SeniorProfile).filter(SeniorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Senior profile not found")

    exp = db.query(PlacementExperience).filter(PlacementExperience.senior_id == profile.id).first()
    if not exp:
        exp = PlacementExperience(senior_id=profile.id)
        db.add(exp)

    exp.rounds_info = json.dumps(exp_in.rounds_info)
    exp.prep_strategy = exp_in.prep_strategy
    exp.difficulties = exp_in.difficulties
    exp.advice_to_juniors = exp_in.advice_to_juniors

    db.commit()
    return {"message": "Placement experience shared successfully"}

@router.get("/public/{senior_id}")
def get_public_senior_profile(senior_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Fetches senior profile obeying privacy rules."""
    profile = db.query(SeniorProfile).filter(SeniorProfile.id == senior_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Senior profile not found")

    priv = json.loads(profile.privacy_settings) if profile.privacy_settings else {}

    skills_out = []
    senior_user = db.query(User).filter(User.id == profile.user_id).first()
    if senior_user:
        for us in senior_user.skills:
            skills_out.append(us.skill.name if us.skill else "")
        projects_out = [{"title": p.title, "description": p.description, "technologies": json.loads(p.technologies) if p.technologies else []} for p in senior_user.projects]
        internships_out = [{"organization": i.organization, "role": i.role, "duration": i.duration_months, "description": i.description} for i in senior_user.internships]
    else:
        projects_out, internships_out = [], []

    journeys_out = []
    for j in profile.journeys:
        journeys_out.append({
            "year_level": j.year_level,
            "skills_learned": json.loads(j.skills_learned) if j.skills_learned else [],
            "activities": json.loads(j.activities) if j.activities else [],
            "milestones": json.loads(j.milestones) if j.milestones else []
        })

    exp_out = None
    if profile.experience:
        exp_out = {
            "rounds_info": json.loads(profile.experience.rounds_info) if profile.experience.rounds_info else [],
            "prep_strategy": profile.experience.prep_strategy,
            "difficulties": profile.experience.difficulties,
            "advice_to_juniors": profile.experience.advice_to_juniors
        }

    return {
        "id": profile.id,
        "name": profile.name,
        "branch": profile.branch,
        "grad_year": profile.grad_year,
        "company_name": profile.company_name,
        "role": profile.role,
        "placement_year": profile.placement_year,
        "verification_status": profile.verification_status,
        "cgpa": profile.cgpa if priv.get("show_cgpa", False) else None,
        "ctc_offered": profile.ctc_offered if priv.get("show_package", False) else None,
        "skills": list(set(skills_out)),
        "projects": projects_out,
        "internships": internships_out,
        "journeys": journeys_out,
        "experience": exp_out,
        "can_view_resume": priv.get("show_resume", True)
    }
