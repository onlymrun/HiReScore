import os
import json
import logging
import sys
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field

# Set up logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

# Add parent directory to path to import storage
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Import local modules
from skill_gap import analyze_skill_gap
from scorer import calculate_relevance_score
from storage import read_jobs

# Pydantic request/response schemas
class ScoreRequest(BaseModel):
    skills: List[str] = Field(default=[], description="List of user skills")
    experience_level: str = Field(default="mid", description="User experience level ('junior', 'mid', 'senior', 'lead')")
    preferred_location: str = Field(default="Remote", description="Preferred location ('Remote', 'San Francisco', etc.)")
    job_id: Optional[str] = Field(default=None, description="ID of job in database")
    job: Optional[Dict[str, Any]] = Field(default=None, description="Or, raw job object to score dynamically")

class SkillGapRequest(BaseModel):
    skills: List[str] = Field(default=[], description="List of user skills")
    job_id: Optional[str] = Field(default=None, description="ID of job in database")
    job: Optional[Dict[str, Any]] = Field(default=None, description="Or, raw job object to analyze dynamically")

app = FastAPI(
    title="HiReScore Scoring & Analysis API",
    description="Microservice for job relevance scoring and skill-gap analysis.",
    version="1.0.0"
)

def load_jobs() -> List[Dict[str, Any]]:
    """Helper to load jobs from database."""
    return read_jobs()

def find_job_by_id(job_id: str) -> Optional[Dict[str, Any]]:
    """Helper to find a job by its ID."""
    jobs = load_jobs()
    for job in jobs:
        if job.get("id") == job_id:
            return job
    return None

@app.get("/")
def read_root():
    return {
        "service": "HiReScore Sourcing and Scoring Microservice",
        "status": "healthy",
        "docs_url": "/docs"
    }

@app.post("/score")
def score_job(payload: ScoreRequest):
    """
    Calculate 0-100 relevance score with breakdown between a user profile and a job.
    Requires either job_id (to look up in database) or a full job object.
    """
    job_obj = None
    
    if payload.job_id:
        job_obj = find_job_by_id(payload.job_id)
        if not job_obj:
            raise HTTPException(status_code=404, detail=f"Job with ID '{payload.job_id}' not found.")
    elif payload.job:
        job_obj = payload.job
    else:
        raise HTTPException(status_code=400, detail="Must provide either 'job_id' or a raw 'job' object in request.")
        
    result = calculate_relevance_score(
        user_skills=payload.skills,
        user_experience_level=payload.experience_level,
        preferred_location=payload.preferred_location,
        job_obj=job_obj
    )
    return result

@app.post("/skill-gap")
def skill_gap_analysis(payload: SkillGapRequest):
    """
    Perform a gap analysis between user skills and a job's required skills.
    Requires either job_id (to look up in database) or a full job object.
    """
    job_obj = None
    
    if payload.job_id:
        job_obj = find_job_by_id(payload.job_id)
        if not job_obj:
            raise HTTPException(status_code=404, detail=f"Job with ID '{payload.job_id}' not found.")
    elif payload.job:
        job_obj = payload.job
    else:
        raise HTTPException(status_code=400, detail="Must provide either 'job_id' or a raw 'job' object in request.")
        
    result = analyze_skill_gap(
        user_skills=payload.skills,
        job_obj=job_obj
    )
    return result

@app.get("/jobs")
def get_jobs(
    skills: Optional[str] = Query(None, description="Comma-separated user skills (e.g. 'Python,React') for dynamic scoring"),
    experience: Optional[str] = Query("mid", description="User experience level for dynamic scoring ('junior', 'mid', 'senior', 'lead')"),
    location: Optional[str] = Query("Remote", description="Preferred location for dynamic scoring")
):
    """
    Return all jobs from database.
    If 'skills' query parameter is provided, automatically scores and sorts ALL jobs by relevance!
    """
    jobs = load_jobs()
    
    if not skills:
        # Just return unmodified list
        return {"total": len(jobs), "jobs": jobs}
        
    # Split skills list
    user_skills = [s.strip() for s in skills.split(",") if s.strip()]
    
    scored_jobs = []
    for job in jobs:
        score_res = calculate_relevance_score(
            user_skills=user_skills,
            user_experience_level=experience,
            preferred_location=location,
            job_obj=job
        )
        
        # Attach score and breakdown to job
        scored_job = dict(job)
        scored_job["relevance_score"] = score_res["overall_score"]
        scored_job["score_breakdown"] = score_res["breakdown"]
        
        # Also perform skill gap analysis
        gap_res = analyze_skill_gap(user_skills=user_skills, job_obj=job)
        scored_job["matching_skills"] = gap_res["matching_skills"]
        scored_job["missing_skills"] = gap_res["missing_skills"]
        scored_job["match_percentage"] = gap_res["match_percentage"]
        
        scored_jobs.append(scored_job)
        
    # Sort by relevance_score descending, then by freshness_score descending
    scored_jobs.sort(key=lambda x: (x.get("relevance_score", 0), x.get("freshness_score", 0)), reverse=True)
    
    return {
        "total": len(scored_jobs),
        "user_query": {
            "skills": user_skills,
            "experience": experience,
            "location": location
        },
        "jobs": scored_jobs
    }
