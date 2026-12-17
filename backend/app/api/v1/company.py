import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.db import get_db
from app.core.security import get_current_user
from app.models.database import Company, CompanyRole, CompanyRoleSkill, SeniorProfile, VerificationStatus, User, UserSkill, Skill, PrivacyConsent
from app.schemas.pydantic_models import CompanyOut, PrivacySettings
from app.services.skill_normalizer import SkillNormalizer

router = APIRouter(prefix="/companies", tags=["Companies & Intelligence"])

@router.get("", response_model=List[CompanyOut])
def get_companies(search: Optional[str] = Query(None), db: Session = Depends(get_db)):
    query = db.query(Company)
    if search:
        query = query.filter(Company.name.ilike(f"%{search}%") | Company.industry.ilike(f"%{search}%"))

    companies = query.all()
    results = []

    for comp in companies:
        seniors = db.query(SeniorProfile).filter(
            SeniorProfile.company_name.ilike(comp.name),
            SeniorProfile.verification_status == VerificationStatus.VERIFIED.value
        ).all()

        # Exclude non-consenting seniors
        v_count = 0
        for s in seniors:
            priv = json.loads(s.privacy_settings) if s.privacy_settings else {}
            consent = db.query(PrivacyConsent).filter(PrivacyConsent.user_id == s.user_id).first()
            if priv.get("consent_analytics", True) is not False and (not consent or consent.consent_analytics):
                v_count += 1

        results.append({
            "id": comp.id,
            "name": comp.name,
            "description": comp.description,
            "industry": comp.industry,
            "website": comp.website,
            "logo_url": comp.logo_url,
            "verified_seniors_count": v_count
        })

    return sorted(results, key=lambda x: x["verified_seniors_count"], reverse=True)

@router.get("/{company_id}/roles")
def get_company_roles(company_id: int, db: Session = Depends(get_db)):
    comp = db.query(Company).filter(Company.id == company_id).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Company not found")

    roles = db.query(CompanyRole).filter(CompanyRole.company_id == comp.id).all()
    out = []
    for r in roles:
        req_skills = []
        for crs in r.required_skills:
            if crs.skill:
                req_skills.append({
                    "skill_name": crs.skill.name,
                    "is_required": crs.is_required,
                    "min_proficiency": crs.min_proficiency
                })
        out.append({
            "id": r.id,
            "title": r.title,
            "description": r.description,
            "experience_level": r.experience_level,
            "official_required_skills": req_skills
        })
    return out

@router.get("/{company_id}/intelligence")
def get_company_intelligence(
    company_id: int, 
    role_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    comp = db.query(Company).filter(Company.id == company_id).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Company not found")

    # Fetch official company roles
    company_roles = db.query(CompanyRole).filter(CompanyRole.company_id == comp.id).all()
    
    # Official role requirements if specific role requested or default first role
    selected_role_obj = None
    if role_id:
        selected_role_obj = db.query(CompanyRole).filter(CompanyRole.id == role_id, CompanyRole.company_id == comp.id).first()
    elif company_roles:
        selected_role_obj = company_roles[0]

    official_requirements = []
    if selected_role_obj:
        for crs in selected_role_obj.required_skills:
            if crs.skill:
                official_requirements.append({
                    "skill": crs.skill.name,
                    "is_required": crs.is_required,
                    "min_proficiency": crs.min_proficiency,
                    "type": "Official Role Requirement"
                })

    # Fetch verified seniors for this company
    query_seniors = db.query(SeniorProfile).filter(
        SeniorProfile.company_name.ilike(comp.name),
        SeniorProfile.verification_status == VerificationStatus.VERIFIED.value
    )
    if selected_role_obj:
        query_seniors = query_seniors.filter(SeniorProfile.role.ilike(f"%{selected_role_obj.title}%"))

    raw_seniors = query_seniors.all()
    
    # Filter out non-consenting seniors
    verified_seniors = []
    for s in raw_seniors:
        priv = json.loads(s.privacy_settings) if s.privacy_settings else {}
        consent = db.query(PrivacyConsent).filter(PrivacyConsent.user_id == s.user_id).first()
        if priv.get("consent_analytics", True) is not False and (not consent or consent.consent_analytics):
            verified_seniors.append(s)

    sample_size = len(verified_seniors)

    # Calculate empirical senior statistics
    roles_count: dict = {}
    skill_count: dict = {}
    tech_count: dict = {}
    senior_list_out = []

    for senior in verified_seniors:
        r = senior.role
        roles_count[r] = roles_count.get(r, 0) + 1

        s_user = db.query(User).filter(User.id == senior.user_id).first()
        sen_skills = []
        sen_projects = []

        if s_user:
            for us in s_user.skills:
                if us.skill:
                    norm_sk = SkillNormalizer.normalize_skill(us.skill.name)
                    sen_skills.append(norm_sk)
                    skill_count[norm_sk] = skill_count.get(norm_sk, 0) + 1

            for p in s_user.projects:
                techs = json.loads(p.technologies) if p.technologies else []
                sen_projects.append({"title": p.title, "description": p.description, "technologies": techs})
                for t in techs:
                    norm_t = SkillNormalizer.normalize_skill(t)
                    tech_count[norm_t] = tech_count.get(norm_t, 0) + 1

        priv = json.loads(senior.privacy_settings) if senior.privacy_settings else {}

        senior_list_out.append({
            "id": senior.id,
            "user_id": senior.user_id,
            "name": senior.name,
            "branch": senior.branch,
            "grad_year": senior.grad_year,
            "company_name": senior.company_name,
            "role": senior.role,
            "placement_year": senior.placement_year,
            "ctc_offered": senior.ctc_offered if priv.get("show_package") else None,
            "cgpa": senior.cgpa if priv.get("show_cgpa") else None,
            "verification_status": senior.verification_status,
            "skills": list(set(sen_skills)),
            "projects": sen_projects
        })

    # Format Empirical Statistics with sample size labeling
    skills_dist = [
        {
            "skill": k, 
            "count": v, 
            "percentage": round((v / max(1, sample_size)) * 100),
            "sample_label": f"Common among {sample_size} verified senior profiles"
        } 
        for k, v in sorted(skill_count.items(), key=lambda x: x[1], reverse=True)[:10]
    ]

    return {
        "company_name": comp.name,
        "selected_role": selected_role_obj.title if selected_role_obj else "All Roles",
        "sample_size": sample_size,
        "sample_size_label": f"Based on {sample_size} verified senior profiles",
        "company_roles": [{"id": r.id, "title": r.title} for r in company_roles],
        "official_role_requirements": official_requirements,
        "empirical_senior_skills": skills_dist,
        "common_technologies": [{"technology": k, "percentage": round((v / max(1, sample_size)) * 100)} for k, v in sorted(tech_count.items(), key=lambda x: x[1], reverse=True)[:8]],
        "verified_seniors": senior_list_out
    }
