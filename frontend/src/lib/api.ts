const SCORING_API_BASE = "/api/scoring";

export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  requirements?: string;
  location: string;
  source_url: string;
  posting_date?: string;
  skills: string[];
  freshness_score?: number;
  relevance_score?: number;
  score_breakdown?: {
    skill_match_score: number;
    experience_fit_score: number;
    location_match_score: number;
    freshness_bonus: number;
  };
  matching_skills?: string[];
  missing_skills?: string[];
  match_percentage?: number;
}

export interface ScoredJobsResponse {
  total: number;
  user_query?: {
    skills: string[];
    experience: string;
    location: string;
  };
  jobs: Job[];
}

export interface ScoreResult {
  overall_score: number;
  breakdown: {
    skill_match_score: number;
    experience_fit_score: number;
    location_match_score: number;
    freshness_bonus: number;
  };
}

export interface SkillGapResult {
  matching_skills: string[];
  missing_skills: string[];
  match_percentage: number;
}

export async function fetchJobs(
  skills?: string[],
  experience?: string,
  location?: string
): Promise<ScoredJobsResponse> {
  const params = new URLSearchParams();
  if (skills && skills.length > 0) params.set("skills", skills.join(","));
  if (experience) params.set("experience", experience);
  if (location) params.set("location", location);

  const query = params.toString();
  const url = `${SCORING_API_BASE}/jobs${query ? `?${query}` : ""}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch jobs: ${res.statusText}`);
  return res.json();
}

export async function scoreJob(
  skills: string[],
  experienceLevel: string,
  preferredLocation: string,
  jobId?: string,
  job?: Partial<Job>
): Promise<ScoreResult> {
  const res = await fetch(`${SCORING_API_BASE}/score`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      skills,
      experience_level: experienceLevel,
      preferred_location: preferredLocation,
      job_id: jobId,
      job: job || undefined,
    }),
  });
  if (!res.ok) throw new Error(`Failed to score job: ${res.statusText}`);
  return res.json();
}

export async function analyzeSkillGap(
  skills: string[],
  jobId?: string,
  job?: Partial<Job>
): Promise<SkillGapResult> {
  const res = await fetch(`${SCORING_API_BASE}/skill-gap`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      skills,
      job_id: jobId,
      job: job || undefined,
    }),
  });
  if (!res.ok) throw new Error(`Failed to analyze skill gap: ${res.statusText}`);
  return res.json();
}