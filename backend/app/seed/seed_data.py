import json
from app.core.db import SessionLocal, init_db
from app.core.security import get_password_hash
from app.models.database import (
    User, UserRole, StudentProfile, SeniorProfile, VerificationStatus,
    Company, CompanyRole, CompanyRoleSkill, Skill, SkillAlias, UserSkill, 
    Project, Internship, SeniorJourney, PlacementExperience, CollegeConfig
)

def seed_database():
    init_db()
    db = SessionLocal()

    try:
        # 1. College Config (Aditya Engineering College - aec.edu.in)
        cfg = db.query(CollegeConfig).first()
        if not cfg:
            db.add(CollegeConfig(domain="aec.edu.in", college_name="Aditya Engineering College (AEC)", allow_any_domain=False))
        else:
            cfg.domain = "aec.edu.in"
            cfg.college_name = "Aditya Engineering College (AEC)"

        # 2. Admin User
        admin_user = db.query(User).filter(User.email == "admin@aec.edu.in").first()
        if not admin_user:
            admin_user = User(
                email="admin@aec.edu.in",
                password_hash=get_password_hash("admin123"),
                role=UserRole.ADMIN.value
            )
            db.add(admin_user)
            db.flush()

        # 3. Companies & Company Roles
        company_names = [
            ("Amazon", "Global e-commerce and cloud computing leader.", "Technology"),
            ("Microsoft", "Global software, cloud, and AI platform developer.", "Software"),
            ("Google", "Multinational technology company specializing in search & cloud.", "Technology"),
            ("TCS", "Global IT services and consulting organization.", "IT Services"),
            ("Infosys", "Next-generation digital services and consulting firm.", "IT Services")
        ]

        companies_dict = {}
        for c_name, desc, ind in company_names:
            comp = db.query(Company).filter(Company.name == c_name).first()
            if not comp:
                comp = Company(name=c_name, description=desc, industry=ind)
                db.add(comp)
                db.flush()
            companies_dict[c_name] = comp

        # 4. Skills Taxonomy & Synonyms
        skill_tax = [
            ("Python", "Language"), ("Java", "Language"), ("C++", "Language"), ("JavaScript", "Language"), ("TypeScript", "Language"), ("SQL", "Language"),
            ("React", "Framework"), ("Next.js", "Framework"), ("Node.js", "Framework"), ("Spring Boot", "Framework"), ("FastAPI", "Framework"),
            ("PostgreSQL", "Database"), ("MySQL", "Database"), ("MongoDB", "Database"), ("Redis", "Database"),
            ("AWS", "Cloud"), ("Azure", "Cloud"), ("Docker", "Cloud"), ("Kubernetes", "Cloud"),
            ("DSA", "Tool"), ("System Design", "Tool"), ("Git", "Tool"), ("Linux", "Tool"), ("REST APIs", "Tool"), ("OOP", "Tool")
        ]

        skills_obj_dict = {}
        for s_name, cat in skill_tax:
            sk = db.query(Skill).filter(Skill.name == s_name).first()
            if not sk:
                sk = Skill(name=s_name, category=cat)
                db.add(sk)
                db.flush()
            skills_obj_dict[s_name] = sk

        # Seed Skill Aliases
        aliases_map = [
            ("JS", "JavaScript"), ("Postgres", "PostgreSQL"), ("Amazon Web Services", "AWS"),
            ("Data Structures", "DSA"), ("Relational Databases", "SQL"), ("Object Oriented Programming", "OOP")
        ]
        for alias_name, target_skill_name in aliases_map:
            sk = skills_obj_dict.get(target_skill_name)
            if sk and not db.query(SkillAlias).filter(SkillAlias.alias == alias_name.lower()).first():
                db.add(SkillAlias(skill_id=sk.id, alias=alias_name.lower()))

        # Seed Official Company Roles & Official Skill Requirements
        amazon_comp = companies_dict.get("Amazon")
        if amazon_comp and not db.query(CompanyRole).filter(CompanyRole.company_id == amazon_comp.id).first():
            role1 = CompanyRole(company_id=amazon_comp.id, title="SDE-1", description="Software Development Engineer 1", experience_level="Entry Level")
            db.add(role1)
            db.flush()
            db.add(CompanyRoleSkill(company_role_id=role1.id, skill_id=skills_obj_dict["DSA"].id, is_required=True, min_proficiency="Advanced"))
            db.add(CompanyRoleSkill(company_role_id=role1.id, skill_id=skills_obj_dict["Java"].id, is_required=True, min_proficiency="Intermediate"))
            db.add(CompanyRoleSkill(company_role_id=role1.id, skill_id=skills_obj_dict["System Design"].id, is_required=True, min_proficiency="Intermediate"))
            db.add(CompanyRoleSkill(company_role_id=role1.id, skill_id=skills_obj_dict["AWS"].id, is_required=False, min_proficiency="Beginner"))

            role2 = CompanyRole(company_id=amazon_comp.id, title="Cloud Support Engineer", description="Infrastructure & Cloud Automation Specialist", experience_level="Entry Level")
            db.add(role2)
            db.flush()
            db.add(CompanyRoleSkill(company_role_id=role2.id, skill_id=skills_obj_dict["AWS"].id, is_required=True, min_proficiency="Advanced"))
            db.add(CompanyRoleSkill(company_role_id=role2.id, skill_id=skills_obj_dict["Linux"].id, is_required=True, min_proficiency="Intermediate"))
            db.add(CompanyRoleSkill(company_role_id=role2.id, skill_id=skills_obj_dict["Python"].id, is_required=True, min_proficiency="Intermediate"))

        # 5. Verified Seniors Data with AEC domain
        seniors_data = [
            {
                "email": "aarav.amazon@aec.edu.in",
                "name": "Aarav Sharma",
                "company": "Amazon",
                "role": "SDE-1",
                "ctc": "28 LPA",
                "cgpa": 8.9,
                "branch": "Computer Science",
                "grad_year": 2025,
                "skills": ["DSA", "Java", "Python", "AWS", "SQL", "System Design", "REST APIs"],
                "projects": [
                    {
                        "title": "Distributed Cloud Storage Engine",
                        "description": "Engineered a distributed key-value storage system utilizing Raft consensus protocol in Java, supporting 10k+ concurrent requests.",
                        "technologies": ["Java", "AWS", "Docker"],
                        "type": "Personal"
                    }
                ],
                "internships": [
                    {
                        "org": "Amazon",
                        "role": "SDE Intern",
                        "dur": 6,
                        "desc": "Built an automated inventory reconciliation microservice handling over 50,000 daily catalog events on AWS Lambda."
                    }
                ],
                "journeys": [
                    {"year": 1, "skills": ["C", "Python", "Basic Programming"], "act": ["Coding Club", "Hackathons"], "milestone": ["Solved 100 LeetCode problems"]},
                    {"year": 2, "skills": ["DSA", "Java", "SQL"], "act": ["Tech Fest Organizer"], "milestone": ["Built first microservice app"]},
                    {"year": 3, "skills": ["System Design", "AWS", "Spring Boot"], "act": ["Amazon SDE Internship"], "milestone": ["Secured Amazon PPO"]},
                    {"year": 4, "skills": ["Advanced DSA", "Distributed Systems"], "act": ["Mentored Juniors"], "milestone": ["Graduated with 8.9 CGPA"]}
                ],
                "experience": {
                    "rounds": [
                        {"round": "Online Assessment (OA)", "description": "2 LeetCode Medium/Hard questions + 20 Work Style behavioral questions."},
                        {"round": "Technical Round 1", "description": "Deep dive into Data Structures & Graph algorithms + Amazon Leadership Principles."},
                        {"round": "Technical Round 2", "description": "High Level System Design of URL shortener + OOD principles."},
                        {"round": "Bar Raiser", "description": "Scenario-based questions focused on Customer Obsession and Bias for Action."}
                    ],
                    "prep": "Practiced 350+ LeetCode problems focusing on Graphs, Dynamic Programming, and Trees. Prepared STAR format behavioral stories.",
                    "difficulties": "Managing time during the Bar Raiser round and writing bug-free code on Amazon Chime shared editor.",
                    "advice": "Master Amazon Leadership Principles early. Your behavioral answers are as critical as your technical coding abilities."
                }
            },
            {
                "email": "ananya.msft@aec.edu.in",
                "name": "Ananya Roy",
                "company": "Microsoft",
                "role": "Software Engineer",
                "ctc": "32 LPA",
                "cgpa": 9.2,
                "branch": "Information Technology",
                "grad_year": 2025,
                "skills": ["C++", "DSA", "Azure", "React", "Node.js", "SQL", "System Design"],
                "projects": [
                    {
                        "title": "Real-time Collaborative Code Editor",
                        "description": "Developed a WebSockets-powered collaborative IDE in React and Node.js with OT conflict resolution.",
                        "technologies": ["React", "Node.js", "TypeScript", "Redis"],
                        "type": "Personal"
                    }
                ],
                "internships": [
                    {
                        "org": "Microsoft",
                        "role": "Software Engineering Intern",
                        "dur": 2,
                        "desc": "Optimized Azure Cosmos DB telemetry ingestion pipeline using C++ and Azure Functions."
                    }
                ],
                "journeys": [
                    {"year": 1, "skills": ["C++", "OOP"], "act": ["Competitive Programming"], "milestone": ["Codeforces Specialist"]},
                    {"year": 2, "skills": ["DSA", "Web Development", "React"], "act": ["Open Source Contributor"], "milestone": ["Built real-time editor"]},
                    {"year": 3, "skills": ["Azure", "System Design"], "act": ["Microsoft Summer Intern"], "milestone": ["Completed Azure Telemetry project"]},
                    {"year": 4, "skills": ["Concurrency", "Operating Systems"], "act": ["Senior Placement Coordinator"], "milestone": ["Joined Microsoft full time"]}
                ],
                "experience": {
                    "rounds": [
                        {"round": "Codility Screening", "description": "3 Algorithmic questions in 90 minutes."},
                        {"round": "Technical Round 1", "description": "Tree traversals + Memory management in C++."},
                        {"round": "Technical Round 2", "description": "Low-level design of elevator system + concurrency lock mechanics."},
                        {"round": "AA / Hiring Manager", "description": "Discussion on internship projects, career aspirations, and cultural fit."}
                    ],
                    "prep": "Focused heavily on OS concepts, C++ pointers/memory, and standard algorithms.",
                    "difficulties": "Designing thread-safe data structures under time pressure.",
                    "advice": "Focus on fundamentals like OS, DBMS, and OOP. Microsoft interviewers appreciate clean, well-commented code."
                }
            }
        ]

        for s_data in seniors_data:
            s_user = db.query(User).filter(User.email == s_data["email"]).first()
            if not s_user:
                s_user = User(
                    email=s_data["email"],
                    password_hash=get_password_hash("senior123"),
                    role=UserRole.SENIOR.value
                )
                db.add(s_user)
                db.flush()

                profile = SeniorProfile(
                    user_id=s_user.id,
                    name=s_data["name"],
                    branch=s_data["branch"],
                    grad_year=s_data["grad_year"],
                    company_name=s_data["company"],
                    role=s_data["role"],
                    placement_year=s_data["grad_year"],
                    ctc_offered=s_data["ctc"],
                    cgpa=s_data["cgpa"],
                    verification_status=VerificationStatus.VERIFIED.value,
                    verified_by_id=admin_user.id,
                    privacy_settings=json.dumps({"show_cgpa": True, "show_package": True, "show_resume": True, "show_contact": False})
                )
                db.add(profile)
                db.flush()

                for sk_name in s_data["skills"]:
                    sk_obj = skills_obj_dict.get(sk_name)
                    if sk_obj:
                        db.add(UserSkill(user_id=s_user.id, skill_id=sk_obj.id, proficiency_level="Advanced"))

                for p in s_data["projects"]:
                    db.add(Project(
                        user_id=s_user.id,
                        title=p["title"],
                        description=p["description"],
                        technologies=json.dumps(p["technologies"]),
                        project_type=p["type"]
                    ))

                for i in s_data["internships"]:
                    db.add(Internship(
                        user_id=s_user.id,
                        organization=i["org"],
                        role=i["role"],
                        duration_months=i["dur"],
                        description=i["desc"]
                    ))

                for j in s_data["journeys"]:
                    db.add(SeniorJourney(
                        senior_id=profile.id,
                        year_level=j["year"],
                        skills_learned=json.dumps(j["skills"]),
                        activities=json.dumps(j["act"]),
                        milestones=json.dumps(j["milestone"])
                    ))

                exp_info = s_data["experience"]
                db.add(PlacementExperience(
                    senior_id=profile.id,
                    rounds_info=json.dumps(exp_info["rounds"]),
                    prep_strategy=exp_info["prep"],
                    difficulties=exp_info["difficulties"],
                    advice_to_juniors=exp_info["advice"]
                ))

        # 6. Default Student User (Pavani - 23a91a12d0@aec.edu.in)
        std_user = db.query(User).filter(User.email == "23a91a12d0@aec.edu.in").first()
        if not std_user:
            std_user = User(
                email="23a91a12d0@aec.edu.in",
                password_hash=get_password_hash("student123"),
                role=UserRole.STUDENT.value
            )
            db.add(std_user)
            db.flush()

            std_profile = StudentProfile(
                user_id=std_user.id,
                name="Pavani",
                branch="Computer Science",
                grad_year=2026,
                cgpa=8.4,
                target_role="SDE-1",
                target_companies=json.dumps(["Amazon", "Microsoft"]),
                bio="Aspiring Software Development Engineer looking to crack top tech placements."
            )
            db.add(std_profile)

            student_skills = ["Python", "SQL", "React", "REST APIs", "Git", "PostgreSQL"]
            for sk_name in student_skills:
                sk_obj = skills_obj_dict.get(sk_name)
                if sk_obj:
                    db.add(UserSkill(user_id=std_user.id, skill_id=sk_obj.id, proficiency_level="Intermediate"))

            db.add(Project(
                user_id=std_user.id,
                title="Smart E-Commerce Portal",
                description="Built a full-stack e-commerce web application using React and FastAPI with SQL database.",
                technologies=json.dumps(["React", "FastAPI", "SQL", "Python"]),
                github_url="https://github.com/student/ecommerce-app",
                project_type="Personal"
            ))

        db.commit()
        print("Database seeded with AEC domain (23a91a12d0@aec.edu.in) successfully!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
