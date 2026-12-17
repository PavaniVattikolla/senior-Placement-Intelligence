from sqlalchemy import Column, Integer, String, Boolean, Float, Text, ForeignKey, DateTime, Enum as SQLEnum
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime
import enum

Base = declarative_base()

class UserRole(str, enum.Enum):
    STUDENT = "student"
    SENIOR = "senior"
    ADMIN = "admin"

class VerificationStatus(str, enum.Enum):
    PENDING = "PENDING"
    VERIFIED = "VERIFIED"
    REJECTED = "REJECTED"

class SkillCategory(str, enum.Enum):
    LANGUAGE = "Language"
    FRAMEWORK = "Framework"
    DATABASE = "Database"
    CLOUD = "Cloud"
    TOOL = "Tool"
    SOFTSKILL = "SoftSkill"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), default=UserRole.STUDENT.value, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    student_profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    senior_profile = relationship("SeniorProfile", back_populates="user", uselist=False, cascade="all, delete-orphan", foreign_keys="[SeniorProfile.user_id]")
    skills = relationship("UserSkill", back_populates="user", cascade="all, delete-orphan")
    projects = relationship("Project", back_populates="user", cascade="all, delete-orphan")
    internships = relationship("Internship", back_populates="user", cascade="all, delete-orphan")
    certifications = relationship("Certification", back_populates="user", cascade="all, delete-orphan")
    resume = relationship("Resume", back_populates="user", uselist=False, cascade="all, delete-orphan")
    resume_versions = relationship("ResumeVersion", back_populates="user", cascade="all, delete-orphan")
    privacy_consent = relationship("PrivacyConsent", back_populates="user", uselist=False, cascade="all, delete-orphan")

class CollegeConfig(Base):
    __tablename__ = "college_config"

    id = Column(Integer, primary_key=True, index=True)
    domain = Column(String(255), default="college.edu", nullable=False)
    college_name = Column(String(255), default="Institute of Technology & Engineering", nullable=False)
    allow_any_domain = Column(Boolean, default=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    name = Column(String(255), nullable=False)
    branch = Column(String(100), nullable=False)
    grad_year = Column(Integer, nullable=False)
    cgpa = Column(Float, nullable=True)
    target_role = Column(String(255), nullable=True)
    target_companies = Column(Text, nullable=True) # JSON list string e.g. ["Amazon", "Microsoft"]
    bio = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="student_profile")

class SeniorProfile(Base):
    __tablename__ = "senior_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    name = Column(String(255), nullable=False)
    branch = Column(String(100), nullable=False)
    grad_year = Column(Integer, nullable=False)
    company_name = Column(String(255), nullable=False, index=True)
    role = Column(String(255), nullable=False)
    placement_year = Column(Integer, nullable=False)
    ctc_offered = Column(String(100), nullable=True)
    cgpa = Column(Float, nullable=True)
    verification_status = Column(String(50), default=VerificationStatus.PENDING.value, index=True)
    verified_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    verification_notes = Column(Text, nullable=True)
    privacy_settings = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="senior_profile", foreign_keys=[user_id])
    journeys = relationship("SeniorJourney", back_populates="senior", cascade="all, delete-orphan")
    experience = relationship("PlacementExperience", back_populates="senior", uselist=False, cascade="all, delete-orphan")

class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    industry = Column(String(100), nullable=True)
    website = Column(String(255), nullable=True)
    logo_url = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    roles = relationship("CompanyRole", back_populates="company", cascade="all, delete-orphan")

class CompanyRole(Base):
    __tablename__ = "company_roles"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    title = Column(String(255), nullable=False, index=True) # e.g. "SDE-1", "Cloud Support Engineer"
    description = Column(Text, nullable=True)
    experience_level = Column(String(100), default="Entry Level")
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", back_populates="roles")
    required_skills = relationship("CompanyRoleSkill", back_populates="role", cascade="all, delete-orphan")

class CompanyRoleSkill(Base):
    __tablename__ = "company_role_skills"

    id = Column(Integer, primary_key=True, index=True)
    company_role_id = Column(Integer, ForeignKey("company_roles.id"), nullable=False)
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=False)
    is_required = Column(Boolean, default=True) # True = Essential, False = Preferred/Bonus
    min_proficiency = Column(String(50), default="Intermediate")

    role = relationship("CompanyRole", back_populates="required_skills")
    skill = relationship("Skill")

class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True, nullable=False)
    category = Column(String(50), default=SkillCategory.LANGUAGE.value, nullable=False)

    aliases = relationship("SkillAlias", back_populates="skill", cascade="all, delete-orphan")

class SkillAlias(Base):
    __tablename__ = "skill_aliases"

    id = Column(Integer, primary_key=True, index=True)
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=False)
    alias = Column(String(100), unique=True, index=True, nullable=False) # e.g. "JS" -> "JavaScript"

    skill = relationship("Skill", back_populates="aliases")

class UserSkill(Base):
    __tablename__ = "user_skills"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=False)
    proficiency_level = Column(String(50), default="Intermediate")

    user = relationship("User", back_populates="skills")
    skill = relationship("Skill")

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    technologies = Column(Text, nullable=True) # JSON list
    github_url = Column(String(255), nullable=True)
    project_type = Column(String(100), default="Personal")

    user = relationship("User", back_populates="projects")

class Internship(Base):
    __tablename__ = "internships"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    organization = Column(String(255), nullable=False)
    role = Column(String(255), nullable=False)
    duration_months = Column(Integer, default=3)
    description = Column(Text, nullable=False)

    user = relationship("User", back_populates="internships")

class Certification(Base):
    __tablename__ = "certifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(255), nullable=False)
    issuing_org = Column(String(255), nullable=False)
    issue_date = Column(String(100), nullable=True)
    credential_url = Column(String(255), nullable=True)

    user = relationship("User", back_populates="certifications")

class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    masked_file_path = Column(String(500), nullable=True)
    parsed_data = Column(Text, nullable=True) # JSON stored parsed attributes
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="resume")

class ResumeVersion(Base):
    __tablename__ = "resume_versions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    version_number = Column(Integer, nullable=False, default=1)
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    masked_file_path = Column(String(500), nullable=True)
    parsed_data = Column(Text, nullable=True) # JSON stored parsed attributes
    is_active = Column(Boolean, default=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="resume_versions")

class SeniorJourney(Base):
    __tablename__ = "senior_journeys"

    id = Column(Integer, primary_key=True, index=True)
    senior_id = Column(Integer, ForeignKey("senior_profiles.id"), nullable=False)
    year_level = Column(Integer, nullable=False) # 1, 2, 3, or 4
    skills_learned = Column(Text, nullable=True) # JSON list
    activities = Column(Text, nullable=True) # JSON list
    milestones = Column(Text, nullable=True) # JSON list

    senior = relationship("SeniorProfile", back_populates="journeys")

class PlacementExperience(Base):
    __tablename__ = "placement_experiences"

    id = Column(Integer, primary_key=True, index=True)
    senior_id = Column(Integer, ForeignKey("senior_profiles.id"), unique=True, nullable=False)
    rounds_info = Column(Text, nullable=True) # JSON list of round details
    prep_strategy = Column(Text, nullable=True)
    difficulties = Column(Text, nullable=True)
    advice_to_juniors = Column(Text, nullable=True)

    senior = relationship("SeniorProfile", back_populates="experience")

class AnalysisSnapshot(Base):
    __tablename__ = "analysis_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    company_name = Column(String(255), nullable=False)
    role_title = Column(String(255), default="SDE-1")
    overall_match_score = Column(Integer, nullable=False)
    component_scores = Column(Text, nullable=False) # JSON breakdown
    senior_sample_size = Column(Integer, default=0)
    skill_gaps = Column(Text, nullable=True) # JSON
    recommendations = Column(Text, nullable=True) # JSON
    model_version = Column(String(50), default="1.0.0-hybrid")
    created_at = Column(DateTime, default=datetime.utcnow)

class PrivacyConsent(Base):
    __tablename__ = "privacy_consents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    consent_analytics = Column(Boolean, default=True)
    consent_public_resume = Column(Boolean, default=True)
    consent_cgpa = Column(Boolean, default=False)
    consent_placement_details = Column(Boolean, default=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="privacy_consent")

class ContentReport(Base):
    __tablename__ = "content_reports"

    id = Column(Integer, primary_key=True, index=True)
    reporter_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    content_type = Column(String(100), nullable=False)
    content_id = Column(Integer, nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(String(50), default="PENDING")
    created_at = Column(DateTime, default=datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(255), nullable=False) # e.g. "USER_LOGIN", "VERIFY_SENIOR"
    resource = Column(String(255), nullable=True) # e.g. "SeniorProfile:3"
    ip_address = Column(String(100), nullable=True)
    details = Column(Text, nullable=True) # JSON details
    timestamp = Column(DateTime, default=datetime.utcnow)
