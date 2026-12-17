import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.services.pii_redactor import PIIRedactor
from app.services.semantic_matcher import SemanticMatcher
from app.services.skill_gap import SkillGapEngine
from app.services.skill_normalizer import SkillNormalizer
from app.core.db import SessionLocal
from app.models.database import User, SeniorProfile, PrivacyConsent, VerificationStatus

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

def test_pii_redactor():
    sample_text = "Contact me at aarav@personalmail.com or +91 98765 43210. Lives at Flat 402, Lotus Apartment."
    redacted = PIIRedactor.redact_text(sample_text)
    assert "[REDACTED EMAIL]" in redacted
    assert "[REDACTED PHONE NUMBER]" in redacted
    assert "+91 98765" not in redacted

def test_skill_normalizer():
    assert SkillNormalizer.normalize_skill("js") == "JavaScript"
    assert SkillNormalizer.normalize_skill("postgres") == "PostgreSQL"
    assert SkillNormalizer.normalize_skill("aws") == "AWS"
    assert SkillNormalizer.normalize_skill("k8s") == "Kubernetes"

def test_company_roles_endpoint():
    res = client.get("/api/v1/companies")
    assert res.status_code == 200
    companies = res.json()
    assert len(companies) > 0

    amazon_id = companies[0]["id"]
    roles_res = client.get(f"/api/v1/companies/{amazon_id}/roles")
    assert roles_res.status_code == 200
    roles = roles_res.json()
    assert isinstance(roles, list)

def test_company_intelligence_role_separation():
    res = client.get("/api/v1/companies")
    comp_id = res.json()[0]["id"]
    
    intel_res = client.get(f"/api/v1/companies/{comp_id}/intelligence")
    assert intel_res.status_code == 200
    data = intel_res.json()
    assert "official_role_requirements" in data
    assert "empirical_senior_skills" in data
    assert "sample_size_label" in data

def test_analysis_reproducibility_and_snapshots():
    # Login as AEC student (23a91a12d0@aec.edu.in)
    login_res = client.post("/api/v1/auth/login", json={"email": "23a91a12d0@aec.edu.in", "password": "student123"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Run comparison run 1
    res1 = client.get("/api/v1/analysis/comparison?company=Amazon", headers=headers).json()
    # Run comparison run 2
    res2 = client.get("/api/v1/analysis/comparison?company=Amazon", headers=headers).json()

    # Verify deterministic reproducibility
    assert res1["overall_match_score"] == res2["overall_match_score"]
    assert res1["skill_match_score"] == res2["skill_match_score"]

    # Verify snapshot recorded with all fields
    snap_res = client.get("/api/v1/analysis/snapshots", headers=headers)
    assert snap_res.status_code == 200
    snapshots = snap_res.json()
    assert len(snapshots) >= 2
    s = snapshots[0]
    assert "company_name" in s and s["company_name"] == "Amazon"
    assert "role_title" in s
    assert "overall_match_score" in s
    assert "component_scores" in s
    assert "senior_sample_size" in s
    assert "model_version" in s
    assert "timestamp" in s

def test_privacy_consent_filtering():
    db = SessionLocal()
    unique_email = f"optout.{uuid.uuid4().hex[:6]}@aec.edu.in"
    try:
        # Create non-consenting senior with unique email
        optout_user = User(email=unique_email, password_hash="hash", role="senior")
        db.add(optout_user)
        db.flush()

        optout_prof = SeniorProfile(
            user_id=optout_user.id,
            name="Optout Senior",
            branch="CS",
            grad_year=2025,
            company_name="Google",
            role="SDE",
            placement_year=2025,
            verification_status="VERIFIED"
        )
        db.add(optout_prof)
        db.flush()

        consent = PrivacyConsent(user_id=optout_user.id, consent_analytics=False)
        db.add(consent)
        db.commit()

        # Query Google company intelligence
        google = client.get("/api/v1/companies?search=Google").json()[0]
        intel = client.get(f"/api/v1/companies/{google['id']}/intelligence").json()
        
        # Verify optout senior is NOT included in company stats
        senior_ids = [s["user_id"] for s in intel["verified_seniors"]]
        assert optout_user.id not in senior_ids
    finally:
        db.close()

def test_security_rbac():
    # Student token cannot access Admin analytics
    login_res = client.post("/api/v1/auth/login", json={"email": "23a91a12d0@aec.edu.in", "password": "student123"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    forbidden_res = client.get("/api/v1/admin/analytics", headers=headers)
    assert forbidden_res.status_code == 403

def test_invalid_file_extension_rejection():
    login_res = client.post("/api/v1/auth/login", json={"email": "23a91a12d0@aec.edu.in", "password": "student123"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Upload invalid file extension .exe
    files = {"file": ("malicious.exe", b"exe contents", "application/octet-stream")}
    res = client.post("/api/v1/resumes/upload", files=files, headers=headers)
    assert res.status_code == 400
    assert "Invalid file extension" in res.json()["detail"]
