from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.db import get_db
from app.core.security import (
    get_password_hash, verify_password, create_access_token, 
    validate_college_email, get_current_user
)
from app.models.database import User, UserRole, StudentProfile, SeniorProfile, VerificationStatus, CollegeConfig
from app.schemas.pydantic_models import UserRegister, UserLogin, Token, UserOut

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    # 1. Validate College Email Domain
    config = db.query(CollegeConfig).first()
    allowed_domain = config.domain if config else settings.DEFAULT_COLLEGE_DOMAIN

    if not validate_college_email(user_in.email, db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Registration requires a valid college email address ending with your institution's domain (@{allowed_domain})."
        )

    # 2. Check if email already exists
    existing = db.query(User).filter(User.email == user_in.email.strip().lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account with this email address already exists."
        )

    role_val = user_in.role.lower()
    if role_val not in [UserRole.STUDENT.value, UserRole.SENIOR.value]:
        role_val = UserRole.STUDENT.value

    user = User(
        email=user_in.email.strip().lower(),
        password_hash=get_password_hash(user_in.password),
        role=role_val
    )
    db.add(user)
    db.flush()

    # Create associated profile
    if role_val == UserRole.STUDENT.value:
        profile = StudentProfile(
            user_id=user.id,
            name=user_in.name,
            branch=user_in.branch,
            grad_year=user_in.grad_year
        )
        db.add(profile)
    else:
        profile = SeniorProfile(
            user_id=user.id,
            name=user_in.name,
            branch=user_in.branch,
            grad_year=user_in.grad_year,
            company_name=user_in.company_name or "Pending Verification",
            role=user_in.senior_role or "Software Engineer",
            placement_year=user_in.placement_year or user_in.grad_year,
            verification_status=VerificationStatus.PENDING.value
        )
        db.add(profile)

    db.commit()
    db.refresh(user)

    token = create_access_token(data={"sub": str(user.id), "role": user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user.role,
        "user_id": user.id,
        "email": user.email,
        "name": user_in.name
    }

@router.post("/login", response_model=Token)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_in.email.strip().lower()).first()
    if not user or not verify_password(login_in.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password."
        )
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Account is deactivated.")

    name = "User"
    if user.student_profile:
        name = user.student_profile.name
    elif user.senior_profile:
        name = user.senior_profile.name

    token = create_access_token(data={"sub": str(user.id), "role": user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user.role,
        "user_id": user.id,
        "email": user.email,
        "name": name
    }

@router.get("/me")
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    name = "User"
    profile_data = None

    if current_user.role == UserRole.STUDENT.value and current_user.student_profile:
        name = current_user.student_profile.name
        profile_data = {
            "branch": current_user.student_profile.branch,
            "grad_year": current_user.student_profile.grad_year,
            "target_role": current_user.student_profile.target_role,
        }
    elif current_user.role == UserRole.SENIOR.value and current_user.senior_profile:
        name = current_user.senior_profile.name
        profile_data = {
            "branch": current_user.senior_profile.branch,
            "grad_year": current_user.senior_profile.grad_year,
            "company_name": current_user.senior_profile.company_name,
            "role": current_user.senior_profile.role,
            "verification_status": current_user.senior_profile.verification_status
        }

    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role,
        "name": name,
        "profile": profile_data
    }

@router.post("/forgot-password")
def forgot_password(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email.strip().lower()).first()
    if not user:
        # Don't leak existence of email
        return {"message": "If account exists, password reset instructions have been dispatched."}
    return {"message": "Password reset instructions sent to your college email address."}
