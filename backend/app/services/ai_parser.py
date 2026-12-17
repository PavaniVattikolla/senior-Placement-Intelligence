import os
import re
from typing import Dict, List, Any
import pypdf
from docx import Document
from app.services.pii_redactor import PIIRedactor

# Skill Taxonomy Database
SKILL_TAXONOMY = {
    "Language": [
        "python", "java", "cpp", "c++", "c", "c#", "javascript", "typescript",
        "go", "golang", "rust", "kotlin", "swift", "php", "ruby", "r", "scala", "sql", "html", "css"
    ],
    "Framework": [
        "react", "react.js", "next.js", "nextjs", "vue", "vue.js", "angular", "node.js", "nodejs",
        "express", "fastapi", "django", "flask", "spring boot", "springboot", "dotnet", ".net",
        "tailwind", "bootstrap", "react native", "flutter"
    ],
    "Database": [
        "postgresql", "postgres", "mysql", "mongodb", "sqlite", "redis", "oracle",
        "dynamodb", "elasticsearch", "cassandra", "firebase", "relational databases", "nosql"
    ],
    "Cloud": [
        "aws", "amazon web services", "azure", "gcp", "google cloud", "docker",
        "kubernetes", "terraform", "serverless", "ec2", "s3", "lambda", "cloud"
    ],
    "Tool": [
        "git", "github", "gitlab", "jira", "postman", "linux", "bash", "jenkins",
        "vscode", "figma", "dsa", "data structures", "algorithms", "oop", "system design"
    ],
    "SoftSkill": [
        "communication", "teamwork", "leadership", "problem solving", "critical thinking",
        "agile", "scrum", "time management", "adaptability"
    ]
}

class ResumeParser:
    """PDF / DOCX Resume Parser with AI/NLP Skill Extraction"""

    @classmethod
    def extract_text_from_pdf(cls, file_path: str) -> str:
        text = ""
        try:
            reader = pypdf.PdfReader(file_path)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        except Exception as e:
            print(f"Error reading PDF: {e}")
        return text

    @classmethod
    def extract_text_from_docx(cls, file_path: str) -> str:
        text = ""
        try:
            doc = Document(file_path)
            for p in doc.paragraphs:
                text += p.text + "\n"
        except Exception as e:
            print(f"Error reading DOCX: {e}")
        return text

    @classmethod
    def parse_resume(cls, file_path: str) -> Dict[str, Any]:
        ext = os.path.splitext(file_path)[1].lower()
        if ext == ".pdf":
            raw_text = cls.extract_text_from_pdf(file_path)
        elif ext in [".docx", ".doc"]:
            raw_text = cls.extract_text_from_docx(file_path)
        else:
            raw_text = ""

        # Extract contact information
        emails = re.findall(PIIRedactor.EMAIL_PATTERN, raw_text)
        phones = re.findall(PIIRedactor.PHONE_PATTERN, raw_text)
        github_links = re.findall(r'github\.com/[a-zA-Z0-9_-]+', raw_text, re.IGNORECASE)
        linkedin_links = re.findall(r'linkedin\.com/in/[a-zA-Z0-9_-]+', raw_text, re.IGNORECASE)

        # Extract Skills dynamically
        lower_text = raw_text.lower()
        extracted_skills: Dict[str, List[str]] = {
            "Language": [], "Framework": [], "Database": [], "Cloud": [], "Tool": [], "SoftSkill": []
        }

        all_detected_skills = []
        for category, skills_list in SKILL_TAXONOMY.items():
            for skill in skills_list:
                # Semantic mapping check (e.g. "relational databases" -> "relational databases" & SQL)
                pattern = r'\b' + re.escape(skill) + r'\b'
                if re.search(pattern, lower_text):
                    clean_name = skill.capitalize() if len(skill) > 3 else skill.upper()
                    if skill == "c++" or skill == "cpp": clean_name = "C++"
                    elif skill == "dsa": clean_name = "DSA"
                    elif skill == "aws": clean_name = "AWS"
                    elif skill == "oop": clean_name = "OOP"
                    elif skill == "sql": clean_name = "SQL"
                    elif skill == "relational databases":
                        clean_name = "SQL"
                        if "SQL" not in extracted_skills["Database"]:
                            extracted_skills["Database"].append("SQL")
                            all_detected_skills.append("SQL")

                    if clean_name not in extracted_skills[category]:
                        extracted_skills[category].append(clean_name)
                        all_detected_skills.append(clean_name)

        # Detect projects section & bullet count
        has_projects = bool(re.search(r'\b(projects|key projects|academic projects)\b', lower_text))
        has_internships = bool(re.search(r'\b(internship|experience|work experience)\b', lower_text))

        sanitized_text = PIIRedactor.redact_text(raw_text)

        return {
            "raw_text_redacted": sanitized_text,
            "email_masked": "[REDACTED EMAIL]" if emails else None,
            "phone_masked": "[REDACTED PHONE]" if phones else None,
            "github_url": f"https://{github_links[0]}" if github_links else None,
            "linkedin_url": f"https://{linkedin_links[0]}" if linkedin_links else None,
            "skills": extracted_skills,
            "all_skills": list(set(all_detected_skills)),
            "has_projects": has_projects,
            "has_internships": has_internships,
            "word_count": len(raw_text.split())
        }
