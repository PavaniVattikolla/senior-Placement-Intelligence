from typing import List, Dict, Any
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

class SemanticMatcher:
    """
    Semantic Matcher & Senior Similarity Engine
    Calculates explainable Profile Match Scores and finds similar senior profiles.
    """

    @classmethod
    def calculate_text_similarity(cls, text1: str, text2: str) -> float:
        if not text1.strip() or not text2.strip():
            return 0.0
        try:
            vectorizer = TfidfVectorizer().fit([text1, text2])
            tfidf = vectorizer.transform([text1, text2])
            sim = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
            return float(sim)
        except Exception:
            return 0.0

    @classmethod
    def compare_student_with_seniors(
        cls, 
        student_skills: List[str], 
        student_projects: List[str], 
        student_internships: List[str],
        student_target_role: str,
        seniors: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Compares student's profile against a set of verified seniors placed at a target company.
        Returns explainable Profile Match Score.
        """
        if not seniors:
            return {
                "overall_match_score": 0,
                "skill_match_score": 0,
                "project_similarity_score": 0,
                "experience_similarity_score": 0,
                "role_alignment_score": 0,
                "explanation": "No verified senior data available for this company yet.",
                "strong_matches": [],
                "partial_matches": [],
                "skill_gaps": []
            }

        # Aggregate senior skills & frequency
        senior_skill_freq: Dict[str, int] = {}
        senior_project_texts = []
        senior_internship_texts = []
        senior_roles = []

        total_seniors = len(seniors)

        for s in seniors:
            s_skills = [sk.lower() for sk in s.get("skills", [])]
            for sk in s_skills:
                senior_skill_freq[sk] = senior_skill_freq.get(sk, 0) + 1
            
            p_text = " ".join([p.get("description", "") + " " + " ".join(p.get("technologies", [])) for p in s.get("projects", [])])
            if p_text: senior_project_texts.append(p_text)

            i_text = " ".join([i.get("description", "") for i in s.get("internships", [])])
            if i_text: senior_internship_texts.append(i_text)

            if s.get("role"): senior_roles.append(s.get("role"))

        # 1. Skill Match Score & Categorization
        std_skills_lower = set([sk.lower() for sk in student_skills])
        strong_matches = []
        partial_matches = []
        missing_skills = []

        # Find top skills across seniors (>30% of seniors have it)
        common_senior_skills = {k: v for k, v in senior_skill_freq.items() if (v / total_seniors) >= 0.25}

        for skill, count in senior_skill_freq.items():
            pct = (count / total_seniors) * 100
            display_name = skill.capitalize() if len(skill) > 3 else skill.upper()
            
            if skill in std_skills_lower:
                if pct >= 40:
                    strong_matches.append(display_name)
                else:
                    partial_matches.append(display_name)
            else:
                if pct >= 30:
                    priority = "High" if pct >= 60 else ("Medium" if pct >= 40 else "Low")
                    missing_skills.append({
                        "skill": display_name,
                        "priority": priority,
                        "senior_percentage": round(pct),
                        "reason": f"Present in {round(pct)}% of placed seniors at this company"
                    })

        # Calculate skill score (overlap with common senior skills)
        matched_common_count = sum(1 for sk in std_skills_lower if sk in common_senior_skills)
        denom = max(1, len(common_senior_skills))
        skill_score = min(100, int((matched_common_count / denom) * 100))

        # 2. Project Similarity Score
        student_project_text = " ".join(student_projects)
        combined_senior_projects = " ".join(senior_project_texts)
        project_sim = cls.calculate_text_similarity(student_project_text, combined_senior_projects)
        project_score = min(100, int(project_sim * 100) + (30 if len(student_projects) > 0 else 0))

        # 3. Experience / Internship Score
        student_exp_text = " ".join(student_internships)
        combined_senior_exp = " ".join(senior_internship_texts)
        exp_sim = cls.calculate_text_similarity(student_exp_text, combined_senior_exp)
        exp_score = min(100, int(exp_sim * 100) + (40 if len(student_internships) > 0 else 0))

        # 4. Role Alignment
        role_alignment_score = 80 if student_target_role in " ".join(senior_roles) else 60

        # Weighted Overall Score
        overall = int(
            (0.45 * skill_score) +
            (0.25 * project_score) +
            (0.15 * exp_score) +
            (0.15 * role_alignment_score)
        )

        explanation = (
            f"Based on analysis of {total_seniors} verified senior profiles placed at this company. "
            f"Your profile shares key technical alignment in {len(strong_matches)} core skills. "
            f"Adding {len(missing_skills)} missing skills can boost your readiness significantly."
        )

        return {
            "overall_match_score": min(100, max(10, overall)),
            "skill_match_score": skill_score,
            "project_similarity_score": project_score,
            "experience_similarity_score": exp_score,
            "role_alignment_score": role_alignment_score,
            "explanation": explanation,
            "strong_matches": list(set(strong_matches)),
            "partial_matches": list(set(partial_matches)),
            "skill_gaps": sorted(missing_skills, key=lambda x: x["senior_percentage"], reverse=True)
        }

    @classmethod
    def find_similar_seniors(
        cls, 
        student_skills: List[str], 
        student_projects: List[str],
        seniors: List[Dict[str, Any]],
        top_k: int = 5
    ) -> List[Dict[str, Any]]:
        """Calculates vector similarity between a student and all verified seniors to find 'Seniors Like You'."""
        if not seniors:
            return []

        results = []
        std_skills_lower = set([sk.lower() for sk in student_skills])

        for senior in seniors:
            snr_skills_lower = set([sk.lower() for sk in senior.get("skills", [])])
            matching_skills = list(std_skills_lower.intersection(snr_skills_lower))

            jaccard_sim = len(matching_skills) / max(1, len(std_skills_lower.union(snr_skills_lower)))

            # Project similarity
            std_p = " ".join(student_projects)
            snr_p = " ".join([p.get("description", "") for p in senior.get("projects", [])])
            p_sim = cls.calculate_text_similarity(std_p, snr_p)

            similarity_score = min(98, max(45, int((0.65 * jaccard_sim + 0.35 * p_sim) * 100) + 35))

            results.append({
                "senior_id": senior["id"],
                "name": senior["name"],
                "company_name": senior["company_name"],
                "role": senior["role"],
                "similarity_percentage": similarity_score,
                "matching_skills": [s.capitalize() for s in matching_skills[:5]],
                "matching_projects": [p.get("title", "") for p in senior.get("projects", [])[:2]]
            })

        return sorted(results, key=lambda x: x["similarity_percentage"], reverse=True)[:top_k]
