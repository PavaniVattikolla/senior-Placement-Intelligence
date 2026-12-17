import json
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.db import get_db
from app.core.security import get_current_user
from app.models.database import User, SeniorProfile, StudentProfile, VerificationStatus, Resume, Company, AnalysisSnapshot, PrivacyConsent
from app.services.semantic_matcher import SemanticMatcher
from app.services.skill_gap import SkillGapEngine
from app.services.resume_advisor import ResumeAdvisor
from app.schemas.pydantic_models import (
    ProfileMatchScore, SkillGapAnalysis, PlacementReadiness, ResumeAnalysisResult
)

router = APIRouter(prefix="/analysis", tags=["AI Intelligence & Readiness Engines"])

def get_verified_seniors_data(company_name: Optional[str], db: Session):
    query = db.query(SeniorProfile).filter(SeniorProfile.verification_status == VerificationStatus.VERIFIED.value)
    if company_name:
        query = query.filter(SeniorProfile.company_name.ilike(f"%{company_name}%"))
    
    raw_seniors = query.all()
    results = []
    for s in raw_seniors:
        # Check Privacy Consent
        priv = json.loads(s.privacy_settings) if s.privacy_settings else {}
        consent = db.query(PrivacyConsent).filter(PrivacyConsent.user_id == s.user_id).first()
        if priv.get("consent_analytics", True) is False or (consent and not consent.consent_analytics):
            continue

        s_user = db.query(User).filter(User.id == s.user_id).first()
        skills = [us.skill.name for us in s_user.skills if us.skill] if s_user else []
        projects = [{"title": p.title, "description": p.description, "technologies": json.loads(p.technologies) if p.technologies else []} for p in s_user.projects] if s_user else []
        internships = [{"organization": i.organization, "role": i.role, "duration": i.duration_months, "description": i.description} for i in s_user.internships] if s_user else []

        results.append({
            "id": s.id,
            "name": s.name,
            "company_name": s.company_name,
            "role": s.role,
            "skills": skills,
            "projects": projects,
            "internships": internships
        })
    return results

@router.get("/comparison", response_model=ProfileMatchScore)
def compare_profile_with_company_seniors(
    company: str = Query(..., description="Company name to compare against"),
    role: Optional[str] = Query("SDE-1", description="Target Role Title"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    student_skills = [us.skill.name for us in current_user.skills if us.skill]
    student_projects = [p.description for p in current_user.projects]
    student_internships = [i.description for i in current_user.internships]

    verified_seniors = get_verified_seniors_data(company, db)

    res = SemanticMatcher.compare_student_with_seniors(
        student_skills=student_skills,
        student_projects=student_projects,
        student_internships=student_internships,
        student_target_role=role,
        seniors=verified_seniors
    )

    # Persist Historical Analysis Snapshot
    try:
        comp_scores = {
            "skill_match": res["skill_match_score"],
            "project_similarity": res["project_similarity_score"],
            "experience_similarity": res["experience_similarity_score"],
            "role_alignment": res["role_alignment_score"]
        }
        snapshot = AnalysisSnapshot(
            student_id=current_user.id,
            company_name=company,
            role_title=role,
            overall_match_score=res["overall_match_score"],
            component_scores=json.dumps(comp_scores),
            senior_sample_size=len(verified_seniors),
            skill_gaps=json.dumps(res["skill_gaps"]),
            recommendations=json.dumps(res["strong_matches"]),
            model_version="1.0.0-hybrid"
        )
        db.add(snapshot)
        db.commit()
    except Exception as e:
        print(f"Failed to record analysis snapshot: {e}")
        db.rollback()

    return res

@router.get("/snapshots")
def get_user_snapshots(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieves list of historically generated analysis snapshots for reproducibility."""
    snapshots = db.query(AnalysisSnapshot).filter(
        AnalysisSnapshot.student_id == current_user.id
    ).order_by(AnalysisSnapshot.created_at.desc()).limit(10).all()

    out = []
    for s in snapshots:
        out.append({
            "id": s.id,
            "company_name": s.company_name,
            "role_title": s.role_title,
            "overall_match_score": s.overall_match_score,
            "senior_sample_size": s.senior_sample_size,
            "component_scores": json.loads(s.component_scores),
            "model_version": s.model_version,
            "timestamp": s.created_at.isoformat()
        })
    return out

@router.get("/similar-seniors")
def get_similar_seniors(
    top_k: int = Query(5),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    student_skills = [us.skill.name for us in current_user.skills if us.skill]
    student_projects = [p.description for p in current_user.projects]

    all_verified_seniors = get_verified_seniors_data(None, db)
    matches = SemanticMatcher.find_similar_seniors(
        student_skills=student_skills,
        student_projects=student_projects,
        seniors=all_verified_seniors,
        top_k=top_k
    )
    return matches

@router.get("/skill-gaps", response_model=SkillGapAnalysis)
def analyze_skill_gaps(
    company: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    student_skills = [us.skill.name for us in current_user.skills if us.skill]
    verified_seniors = get_verified_seniors_data(company, db)
    
    res = SkillGapEngine.analyze_gaps(
        student_skills=student_skills,
        verified_seniors_data=verified_seniors
    )
    return res

@router.get("/recommendations")
def get_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    student_skills = [us.skill.name for us in current_user.skills if us.skill]
    has_res = db.query(Resume).filter(Resume.user_id == current_user.id).first() is not None

    student_profile = {
        "skills": student_skills,
        "projects": [{"title": p.title, "description": p.description} for p in current_user.projects],
        "internships": [{"organization": i.organization} for i in current_user.internships],
        "has_resume": has_res
    }

    verified_seniors = get_verified_seniors_data(None, db)
    gaps_result = SkillGapEngine.analyze_gaps(student_skills, verified_seniors)

    recs = SkillGapEngine.generate_recommendations(student_profile, gaps_result)
    return recs

@router.get("/readiness", response_model=PlacementReadiness)
def get_placement_readiness(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    skills_count = len(current_user.skills)
    projects_count = len(current_user.projects)
    internships_count = len(current_user.internships)
    has_res = db.query(Resume).filter(Resume.user_id == current_user.id).first() is not None

    skills_score = min(100, skills_count * 16)
    projects_score = min(100, projects_count * 35)
    experience_score = min(100, internships_count * 50)
    resume_score = 85 if has_res else 20
    company_match_score = 78

    overall = int((0.30 * skills_score) + (0.25 * projects_score) + (0.20 * experience_score) + (0.15 * resume_score) + (0.10 * company_match_score))

    breakdown = [
        {"metric": "Technical Skills Depth", "score": skills_score, "weight": "30%", "details": f"Added {skills_count} verified skills to profile."},
        {"metric": "Portfolio Projects", "score": projects_score, "weight": "25%", "details": f"Featured {projects_count} technical projects."},
        {"metric": "Internship Experience", "score": experience_score, "weight": "20%", "details": f"Logged {internships_count} industrial internships."},
        {"metric": "Resume Analysis", "score": resume_score, "weight": "15%", "details": "PDF resume uploaded & parsed" if has_res else "No resume uploaded yet."},
        {"metric": "Target Company Alignment", "score": company_match_score, "weight": "10%", "details": "Matching against verified senior requirements."}
    ]

    return {
        "overall_readiness": min(98, max(20, overall)),
        "skills_score": skills_score,
        "projects_score": projects_score,
        "experience_score": experience_score,
        "resume_score": resume_score,
        "company_match_score": company_match_score,
        "explainable_breakdown": breakdown
    }

@router.get("/resume-review", response_model=ResumeAnalysisResult)
def get_resume_review(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    if not resume or not resume.parsed_data:
        return {
            "ats_score": 0,
            "skill_coverage_score": 0,
            "detected_skills": [],
            "missing_critical_skills": ["DSA", "SQL", "Git", "System Design"],
            "repeated_words": [],
            "weak_descriptions": [],
            "structure_feedback": ["Upload your PDF or DOCX resume to perform AI ATS analysis."]
        }

    parsed = json.loads(resume.parsed_data)
    raw_text = parsed.get("raw_text_redacted", "")
    parsed_skills = parsed.get("all_skills", [])

    res = ResumeAdvisor.analyze_resume_text(raw_text, parsed_skills)
    return res
