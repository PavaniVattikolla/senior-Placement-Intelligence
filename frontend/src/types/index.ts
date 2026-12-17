export type Role = 'student' | 'senior' | 'admin';

export interface User {
  id: number;
  email: string;
  role: Role;
  name: string;
  profile?: any;
}

export interface UserSkill {
  id: number;
  skill_id: number;
  skill_name: string;
  category: string;
  proficiency_level: string;
}

export interface Project {
  id: number;
  title: string;
  description: string;
  technologies: string[];
  github_url?: string;
  project_type: string;
}

export interface Internship {
  id: number;
  organization: string;
  role: string;
  duration_months: number;
  description: string;
}

export interface PrivacySettings {
  show_cgpa: boolean;
  show_package: boolean;
  show_resume: boolean;
  show_contact: boolean;
}

export interface SeniorJourneyYear {
  year_level: number;
  skills_learned: string[];
  activities: string[];
  milestones: string[];
}

export interface PlacementExperience {
  rounds_info: { round: string; description: string }[];
  prep_strategy: string;
  difficulties: string;
  advice_to_juniors: string;
}

export interface StudentProfile {
  id: number;
  user_id: number;
  name: string;
  branch: string;
  grad_year: number;
  cgpa?: number;
  target_role?: string;
  target_companies: string[];
  bio?: string;
  skills: UserSkill[];
  projects: Project[];
  internships: Internship[];
  certifications: any[];
  has_resume: boolean;
}

export interface SeniorProfile {
  id: number;
  user_id: number;
  name: string;
  branch: string;
  grad_year: number;
  company_name: string;
  role: string;
  placement_year: number;
  ctc_offered?: string;
  cgpa?: number;
  verification_status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  privacy_settings: PrivacySettings;
  skills: UserSkill[];
  projects: Project[];
  internships: Internship[];
  journeys: SeniorJourneyYear[];
  experience?: PlacementExperience;
  has_resume: boolean;
}

export interface Company {
  id: number;
  name: string;
  description?: string;
  industry?: string;
  website?: string;
  logo_url?: string;
  verified_seniors_count: number;
}

export interface CompanyIntelligence {
  company_name: string;
  sample_size: number;
  roles_distribution: { role: string; count: number; percentage: number }[];
  common_skills: { skill: string; count: number; percentage: number }[];
  common_technologies: { technology: string; count: number; percentage: number }[];
  common_project_patterns: { pattern: string; count: number; percentage: number }[];
  internship_statistics: { has_internship_pct: number; avg_duration_months: number };
  verified_seniors: SeniorProfile[];
}

export interface ProfileMatchScore {
  overall_match_score: number;
  skill_match_score: number;
  project_similarity_score: number;
  experience_similarity_score: number;
  role_alignment_score: number;
  explanation: string;
  strong_matches: string[];
  partial_matches: string[];
  skill_gaps: { skill: string; priority: string; senior_percentage: number; reason: string }[];
}

export interface SimilarSeniorMatch {
  senior_id: number;
  name: string;
  company_name: string;
  role: string;
  similarity_percentage: number;
  matching_skills: string[];
  matching_projects: string[];
}

export interface SkillGapAnalysis {
  skills_you_have: string[];
  company_top_skills: string[];
  missing_skills: string[];
  prioritized_gaps: { skill: string; priority: string; percentage: number; reason: string }[];
}

export interface PlacementReadiness {
  overall_readiness: number;
  skills_score: number;
  projects_score: number;
  experience_score: number;
  resume_score: number;
  company_match_score: number;
  explainable_breakdown: { metric: string; score: number; weight: string; details: string }[];
}

export interface ResumeAnalysisResult {
  ats_score: number;
  skill_coverage_score: number;
  detected_skills: string[];
  missing_critical_skills: string[];
  repeated_words: string[];
  weak_descriptions: { original: string; suggested: string; reason: string }[];
  structure_feedback: string[];
}

export interface AdminAnalytics {
  total_students: number;
  total_seniors: number;
  verified_seniors: number;
  pending_verifications: number;
  total_companies: number;
  total_resumes: number;
  most_searched_companies: { name: string; searches: number; verified_seniors: number }[];
  top_skills_in_demand: { skill: string; demand_count: number }[];
}
