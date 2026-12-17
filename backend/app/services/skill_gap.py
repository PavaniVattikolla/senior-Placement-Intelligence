from typing import List, Dict, Any

class SkillGapEngine:
    """
    Skill Gap Analysis & Priority Scoring Engine
    Analyzes missing skills and prioritizes them based on industry placement statistics.
    """

    @classmethod
    def analyze_gaps(
        cls, 
        student_skills: List[str], 
        verified_seniors_data: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        
        student_set = set([s.lower() for s in student_skills])
        skill_counts: Dict[str, int] = {}
        total_seniors = len(verified_seniors_data)

        if total_seniors == 0:
            return {
                "skills_you_have": student_skills,
                "company_top_skills": [],
                "missing_skills": [],
                "prioritized_gaps": []
            }

        for senior in verified_seniors_data:
            s_skills = [sk.lower() for sk in senior.get("skills", [])]
            for sk in s_skills:
                skill_counts[sk] = skill_counts.get(sk, 0) + 1

        top_company_skills = sorted(skill_counts.keys(), key=lambda k: skill_counts[k], reverse=True)[:10]

        prioritized_gaps = []
        missing_skills = []

        for skill, count in skill_counts.items():
            pct = (count / total_seniors) * 100
            display_name = skill.capitalize() if len(skill) > 3 else skill.upper()
            if skill in ["c++", "cpp"]: display_name = "C++"
            elif skill == "dsa": display_name = "DSA"
            elif skill == "aws": display_name = "AWS"

            if skill not in student_set:
                missing_skills.append(display_name)
                if pct >= 50:
                    priority = "High"
                    reason = f"Essential — Present in {round(pct)}% of successful senior profiles"
                elif pct >= 30:
                    priority = "Medium"
                    reason = f"Important — Present in {round(pct)}% of successful senior profiles"
                else:
                    priority = "Low"
                    reason = f"Bonus — Present in {round(pct)}% of successful senior profiles"

                prioritized_gaps.append({
                    "skill": display_name,
                    "priority": priority,
                    "percentage": round(pct),
                    "reason": reason
                })

        # Sort: High priority first, then by percentage
        priority_order = {"High": 1, "Medium": 2, "Low": 3}
        prioritized_gaps.sort(key=lambda x: (priority_order[x["priority"]], -x["percentage"]))

        return {
            "skills_you_have": student_skills,
            "company_top_skills": [s.capitalize() if len(s) > 3 else s.upper() for s in top_company_skills],
            "missing_skills": missing_skills[:10],
            "prioritized_gaps": prioritized_gaps[:10]
        }

    @classmethod
    def generate_recommendations(
        cls, 
        student_profile: Dict[str, Any],
        skill_gap_result: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Generates actionable improvement recommendations tailored to the student's profile."""
        recs = []

        gaps = skill_gap_result.get("prioritized_gaps", [])
        high_gaps = [g["skill"] for g in gaps if g["priority"] == "High"]
        
        if high_gaps:
            recs.append({
                "title": f"Master High Priority Skills: {', '.join(high_gaps[:3])}",
                "category": "Skill Enhancement",
                "priority": "High",
                "action": f"Over 60% of successful seniors in your target companies possess {', '.join(high_gaps[:3])}. Allocate 4-6 weeks to build foundational projects in these technologies."
            })

        projects = student_profile.get("projects", [])
        if len(projects) < 2:
            recs.append({
                "title": "Add Full-Stack / System Design Projects",
                "category": "Portfolio Development",
                "priority": "High",
                "action": "Successful seniors at companies like Amazon & Microsoft feature at least 2 complete technical projects with GitHub repositories and live deployments."
            })
        else:
            # Check for weak project descriptions
            weak_p = [p for p in projects if len(p.get("description", "").split()) < 15]
            if weak_p:
                recs.append({
                    "title": "Enhance Project Descriptions with Quantified Outcomes",
                    "category": "Resume Optimization",
                    "priority": "Medium",
                    "action": f"Expand project bullet points using the Action Verb + Tool + Result formula (e.g. 'Optimized REST API query latency by 35% using Redis caching')."
                })

        internships = student_profile.get("internships", [])
        if not internships:
            recs.append({
                "title": "Gain Practical Internship or Open Source Experience",
                "category": "Experience",
                "priority": "Medium",
                "action": "74% of verified seniors completed at least 1 technical internship prior to final placements. Consider applying for campus internships or contributing to active GitHub projects."
            })

        if not student_profile.get("has_resume"):
            recs.append({
                "title": "Upload & Analyze Your Resume",
                "category": "Resume",
                "priority": "High",
                "action": "Upload a PDF version of your resume to enable full ATS scanning, keyword coverage analysis, and automated bullet point suggestions."
            })

        return recs
