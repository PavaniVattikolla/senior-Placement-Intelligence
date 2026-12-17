import re
from typing import Dict, List

DEFAULT_ALIASES = {
    "js": "JavaScript",
    "javascript": "JavaScript",
    "ts": "TypeScript",
    "typescript": "TypeScript",
    "py": "Python",
    "python": "Python",
    "cpp": "C++",
    "c++": "C++",
    "golang": "Go",
    "go": "Go",
    "postgres": "PostgreSQL",
    "postgresql": "PostgreSQL",
    "mongo": "MongoDB",
    "mongodb": "MongoDB",
    "react": "React",
    "reactjs": "React",
    "react.js": "React",
    "next": "Next.js",
    "nextjs": "Next.js",
    "next.js": "Next.js",
    "node": "Node.js",
    "nodejs": "Node.js",
    "node.js": "Node.js",
    "aws": "AWS",
    "amazon web services": "AWS",
    "gcp": "GCP",
    "google cloud": "GCP",
    "azure": "Azure",
    "docker": "Docker",
    "k8s": "Kubernetes",
    "kubernetes": "Kubernetes",
    "dsa": "DSA",
    "data structures": "DSA",
    "data structures & algorithms": "DSA",
    "system design": "System Design",
    "ood": "OOP",
    "oop": "OOP",
    "object oriented programming": "OOP",
    "sql": "SQL",
    "relational databases": "SQL",
    "rest": "REST APIs",
    "rest api": "REST APIs",
    "rest apis": "REST APIs",
    "restful apis": "REST APIs"
}

class SkillNormalizer:
    """
    Canonical Skill Normalizer Engine
    Standardizes skill names and aliases across resume parser, student profiles, and senior profiles.
    """

    @classmethod
    def normalize_skill(cls, skill_raw: str, custom_aliases: Dict[str, str] = None) -> str:
        if not skill_raw or not skill_raw.strip():
            return ""

        clean = skill_raw.strip().lower()

        # Check custom DB aliases first if provided
        if custom_aliases and clean in custom_aliases:
            return custom_aliases[clean]

        # Check default alias taxonomy dictionary
        if clean in DEFAULT_ALIASES:
            return DEFAULT_ALIASES[clean]

        # Fallback formatting (capitalize terms longer than 3 chars, upper short terms)
        if len(clean) <= 3:
            return clean.upper()
        return skill_raw.strip().title()

    @classmethod
    def normalize_list(cls, skills_raw: List[str], custom_aliases: Dict[str, str] = None) -> List[str]:
        normalized = set()
        for sk in skills_raw:
            norm = cls.normalize_skill(sk, custom_aliases)
            if norm:
                normalized.add(norm)
        return sorted(list(normalized))
