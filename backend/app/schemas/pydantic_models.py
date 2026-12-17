from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- Auth Schemas ---
class UserRegister(BaseModel):
    email: str
    password: str
    role: str = "student" # student or senior
    name: str
    branch: str
    grad_year: int
    # Senior specific fields (optional during signup, or completed in profile)
    company_name: Optional[str] = None
    senior_role: Optional[str] = None
    placement_year: Optional[int] = None

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: int
    email: str
    name: str

class UserOut(BaseModel):
    id: int
    email: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- Student Profile Schemas ---
class StudentProfileCreateUpdate(BaseModel):
    name: str
    branch: str
    grad_year: int
    cgpa: Optional[float] = None
    target_role: Optional[str] = None
    target_companies: Optional[List[str]] = []
    bio: Optional[str] = None

class UserSkillCreate(BaseModel):
    skill_name: str
    category: str = "Language"
    proficiency_level: str = "Intermediate"

class UserSkillOut(BaseModel):
    id: int
    skill_id: int
    skill_name: str
    category: str
    proficiency_level: str

class ProjectCreateUpdate(BaseModel):
    title: str
    description: str
    technologies: List[str] = []
    github_url: Optional[str] = None
    project_type: str = "Personal"

class ProjectOut(BaseModel):
    id: int
    title: str
    description: str
    technologies: List[str]
    github_url: Optional[str]
    project_type: str

class InternshipCreateUpdate(BaseModel):
    organization: str
    role: str
    duration_months: int
    description: str

class InternshipOut(BaseModel):
    id: int
    organization: str
    role: str
    duration_months: int
    description: str

class CertificationCreateUpdate(BaseModel):
    name: str
    issuing_org: str
    issue_date: Optional[str] = None
    credential_url: Optional[str] = None

class CertificationOut(BaseModel):
    id: int
    name: str
    issuing_org: str
    issue_date: Optional[str]
    credential_url: Optional[str]

class StudentProfileOut(BaseModel):
    id: int
    user_id: int
    name: str
    branch: str
    grad_year: int
    cgpa: Optional[float]
    target_role: Optional[str]
    target_companies: List[str]
    bio: Optional[str]
    skills: List[UserSkillOut] = []
    projects: List[ProjectOut] = []
    internships: List[InternshipOut] = []
    certifications: List[CertificationOut] = []
    has_resume: bool = False

# --- Senior Profile & Privacy Schemas ---
class PrivacySettings(BaseModel):
    show_cgpa: bool = False
    show_package: bool = False
    show_resume: bool = True
    show_contact: bool = False

class SeniorProfileCreateUpdate(BaseModel):
    name: str
    branch: str
    grad_year: int
    company_name: str
    role: str
    placement_year: int
    ctc_offered: Optional[str] = None
    cgpa: Optional[float] = None
    privacy_settings: Optional[PrivacySettings] = Field(default_factory=PrivacySettings)

class SeniorJourneyYear(BaseModel):
    year_level: int # 1 to 4
    skills_learned: List[str] = []
    activities: List[str] = []
    milestones: List[str] = []

class PlacementExperienceCreateUpdate(BaseModel):
    rounds_info: List[Dict[str, str]] = [] # [{"round": "Online Assessment", "description": "2 Coding + 20 MCQs"}]
    prep_strategy: str
    difficulties: str
    advice_to_juniors: str

class SeniorProfileOut(BaseModel):
    id: int
    user_id: int
    name: str
    branch: str
    grad_year: int
    company_name: str
    role: str
    placement_year: int
    ctc_offered: Optional[str] = None
    cgpa: Optional[float] = None
    verification_status: str
    privacy_settings: PrivacySettings
    skills: List[UserSkillOut] = []
    projects: List[ProjectOut] = []
    internships: List[InternshipOut] = []
    certifications: List[CertificationOut] = []
    journeys: List[SeniorJourneyYear] = []
    experience: Optional[Dict[str, Any]] = None
    has_resume: bool = False

# --- Company Schemas ---
class CompanyOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    industry: Optional[str]
    website: Optional[str]
    logo_url: Optional[str]
    verified_seniors_count: int = 0

class CompanyIntelligence(BaseModel):
    company_name: str
    sample_size: int
    roles_distribution: List[Dict[str, Any]] # [{"role": "SDE-1", "count": 12, "percentage": 40}]
    common_skills: List[Dict[str, Any]] # [{"skill": "DSA", "count": 25, "percentage": 82}]
    common_technologies: List[Dict[str, Any]]
    common_project_patterns: List[Dict[str, Any]]
    internship_statistics: Dict[str, Any]
    verified_seniors: List[SeniorProfileOut]

# --- AI & Comparison Schemas ---
class ProfileMatchScore(BaseModel):
    overall_match_score: int # 0 - 100%
    skill_match_score: int
    project_similarity_score: int
    experience_similarity_score: int
    role_alignment_score: int
    explanation: str
    strong_matches: List[str]
    partial_matches: List[str]
    skill_gaps: List[Dict[str, Any]] # [{"skill": "AWS", "priority": "High", "reason": "Present in 80% seniors"}]

class SimilarSeniorMatch(BaseModel):
    senior_id: int
    name: str
    company_name: str
    role: str
    similarity_percentage: int
    matching_skills: List[str]
    matching_projects: List[str]

class SkillGapAnalysis(BaseModel):
    skills_you_have: List[str]
    company_top_skills: List[str]
    missing_skills: List[str]
    prioritized_gaps: List[Dict[str, Any]]

class PlacementReadiness(BaseModel):
    overall_readiness: int
    skills_score: int
    projects_score: int
    experience_score: int
    resume_score: int
    company_match_score: int
    explainable_breakdown: List[Dict[str, Any]]

class ResumeAnalysisResult(BaseModel):
    ats_score: int
    skill_coverage_score: int
    detected_skills: List[str]
    missing_critical_skills: List[str]
    repeated_words: List[str]
    weak_descriptions: List[Dict[str, str]] # original vs suggested
    structure_feedback: List[str]

# --- Admin Schemas ---
class AdminSeniorVerifyRequest(BaseModel):
    verification_status: str # VERIFIED or REJECTED
    notes: Optional[str] = None

class AdminCollegeConfigUpdate(BaseModel):
    domain: str
    college_name: str
    allow_any_domain: bool

class AdminAnalytics(BaseModel):
    total_students: int
    total_seniors: int
    verified_seniors: int
    pending_verifications: int
    total_companies: int
    total_resumes: int
    most_searched_companies: List[Dict[str, Any]]
    top_skills_in_demand: List[Dict[str, Any]]
