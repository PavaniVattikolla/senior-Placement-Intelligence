from typing import Dict, List, Any
import re

WEAK_PHRASES = [
    "worked on", "created a", "made a", "built a", "did research",
    "responsible for", "helped in", "assisted with", "handled"
]

ACTION_SUGGESTIONS = {
    "created a": "Engineered a scalable",
    "built a": "Architected and deployed a",
    "worked on": "Spearheaded the development of",
    "made a": "Designed and implemented a",
    "responsible for": "Orchestrated and managed",
    "helped in": "Collaborated on optimizing"
}

class ResumeAdvisor:
    """
    AI Resume Analyzer & Bullet Point Enhancer
    Evaluates ATS Readability, Action-Verb Density, Impact Metrics, and Structure.
    """

    @classmethod
    def analyze_resume_text(cls, raw_text: str, parsed_skills: List[str]) -> Dict[str, Any]:
        if not raw_text:
            return {
                "ats_score": 0,
                "skill_coverage_score": 0,
                "detected_skills": [],
                "missing_critical_skills": ["DSA", "SQL", "Git", "System Design"],
                "repeated_words": [],
                "weak_descriptions": [],
                "structure_feedback": ["Upload a resume to get AI-powered feedback."]
            }

        text_lower = raw_text.lower()
        words = re.findall(r'\b[a-zA-Z]{4,}\b', text_lower)

        # 1. Word repetition count
        word_counts = {}
        for w in words:
            if w not in ["with", "that", "this", "from", "using", "have", "been", "were", "used"]:
                word_counts[w] = word_counts.get(w, 0) + 1
        
        repeated = [f"'{word}' (used {cnt} times)" for word, cnt in word_counts.items() if cnt >= 5]

        # 2. Find weak bullet point descriptions
        weak_descriptions = []
        lines = [line.strip() for line in raw_text.split("\n") if len(line.strip()) > 15]

        for line in lines:
            for weak in WEAK_PHRASES:
                if weak in line.lower():
                    replacement = ACTION_SUGGESTIONS.get(weak, "Engineered")
                    improved = re.sub(r'\b' + re.escape(weak) + r'\b', replacement, line, flags=re.IGNORECASE)
                    if not re.search(r'\d+%|\d+\s*(ms|sec|users|req)', improved):
                        improved += " resulting in a 25% performance optimization."
                    
                    weak_descriptions.append({
                        "original": line[:100] + "..." if len(line) > 100 else line,
                        "suggested": improved[:140] + "..." if len(improved) > 140 else improved,
                        "reason": f"Uses weak passive phrase '{weak}'. Replace with active impact verbs."
                    })
                    break
            if len(weak_descriptions) >= 4:
                break

        # 3. Structure & ATS Checks
        structure_feedback = []
        if not re.search(r'\b(education|university|college|b\.tech|degree)\b', text_lower):
            structure_feedback.append("Missing explicit 'Education' section header.")
        if not re.search(r'\b(projects|key projects)\b', text_lower):
            structure_feedback.append("Add a dedicated 'Projects' section with technologies used.")
        if not re.search(r'\b(skills|technical skills)\b', text_lower):
            structure_feedback.append("Ensure your 'Technical Skills' are clearly grouped by category (Languages, Databases, Cloud).")
        
        # Action metrics check (% or numbers)
        has_metrics = bool(re.search(r'(\d+%|\d+\s*x|\$\d+|\d+\s*users|\d+\s*ms)', text_lower))
        if not has_metrics:
            structure_feedback.append("Include measurable metrics (e.g. 'reduced load time by 30%', 'handled 500+ daily requests').")

        # 4. Critical Skills Check
        critical_industry_skills = ["DSA", "Python", "SQL", "Git", "AWS", "System Design", "Docker", "REST API"]
        missing_critical = [s for s in critical_industry_skills if s.lower() not in [sk.lower() for sk in parsed_skills]]

        # ATS Score Calculation
        base_score = 60
        if len(parsed_skills) >= 5: base_score += 15
        if has_metrics: base_score += 10
        if len(structure_feedback) == 0: base_score += 15
        else: base_score -= (len(structure_feedback) * 5)
        
        ats_score = min(98, max(35, base_score))
        skill_coverage_score = min(100, int((len(parsed_skills) / 10) * 100))

        if not structure_feedback:
            structure_feedback.append("Excellent structural layout! Clear section headers detected.")

        return {
            "ats_score": ats_score,
            "skill_coverage_score": skill_coverage_score,
            "detected_skills": [s.capitalize() if len(s) > 3 else s.upper() for s in parsed_skills],
            "missing_critical_skills": missing_critical,
            "repeated_words": repeated[:5],
            "weak_descriptions": weak_descriptions,
            "structure_feedback": structure_feedback
        }
