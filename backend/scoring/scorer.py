import re
import os
import sys

# Add backend directory to path so we can import config/scorer if needed
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if backend_dir not in sys.path:
    sys.path.append(backend_dir)

from scoring.skill_gap import analyze_skill_gap

def infer_job_experience_level(job_obj):
    """Infer the experience level of a job from its title and description."""
    title_lower = job_obj.get("title", "").lower()
    desc_lower = job_obj.get("description", "").lower()
    
    # 1. Check title keywords
    if any(kw in title_lower for kw in ["lead", "principal", "staff", "architect", "director"]):
        return "lead"
    if any(kw in title_lower for kw in ["senior", "sr", "iii", "iv"]):
        return "senior"
    if any(kw in title_lower for kw in ["junior", "jr", "entry", "associate", "intern", "i"]):
        return "junior"
        
    # 2. Check description keywords
    if any(kw in desc_lower for kw in ["lead engineer", "principal engineer", "staff engineer"]):
        return "lead"
    if any(kw in desc_lower for kw in ["senior engineer", "senior developer", "5+ years", "8+ years", "6+ years"]):
        return "senior"
    if any(kw in desc_lower for kw in ["junior engineer", "entry level", "new grad", "0-2 years", "1-2 years"]):
        return "junior"
        
    # Default to mid-level
    return "mid"

def calculate_relevance_score(user_skills, user_experience_level, preferred_location, job_obj):
    """
    Calculate a relevance score (0-100) for a job posting based on user profile.
    
    Args:
        user_skills (list): List of user skills.
        user_experience_level (str): "junior", "mid", "senior", or "lead".
        preferred_location (str): Preferred location (e.g., "Remote", "San Francisco, CA").
        job_obj (dict): Job posting object.
        
    Returns:
        dict: {
            "overall_score": int (0-100),
            "breakdown": {
                "skill_match_score": float,
                "experience_fit_score": float,
                "location_match_score": float,
                "freshness_bonus": float
            }
        }
    """
    # Initialize scores
    skill_score = 0.0
    experience_score = 0.0
    location_score = 0.0
    freshness_score = 0.0
    
    # --- 1. Skill Match Score (Max 40 points) ---
    gap_analysis = analyze_skill_gap(user_skills, job_obj)
    match_pct = gap_analysis.get("match_percentage", 0.0)
    skill_score = (match_pct / 100.0) * 40.0
    
    # --- 2. Experience Fit Score (Max 30 points) ---
    job_exp = infer_job_experience_level(job_obj)
    user_exp = user_experience_level.lower().strip() if user_experience_level else "mid"
    
    # Mapping experience levels to numeric order
    exp_order = {"junior": 1, "mid": 2, "senior": 3, "lead": 4}
    user_val = exp_order.get(user_exp, 2)
    job_val = exp_order.get(job_exp, 2)
    
    if user_val == job_val:
        experience_score = 30.0  # Perfect fit
    elif user_val > job_val:
        # User is overqualified
        diff = user_val - job_val
        if diff == 1:
            experience_score = 25.0  # Slightly overqualified
        else:
            experience_score = 20.0  # Significantly overqualified
    else:
        # User is underqualified
        diff = job_val - user_val
        if diff == 1:
            experience_score = 15.0  # Slightly underqualified
        else:
            experience_score = 5.0   # Significantly underqualified
            
    # --- 3. Location Match Score (Max 20 points) ---
    job_loc = job_obj.get("location", "").lower().strip()
    pref_loc = preferred_location.lower().strip() if preferred_location else "remote"
    
    if "remote" in pref_loc:
        if "remote" in job_loc:
            location_score = 20.0
        else:
            location_score = 5.0 # Remote preference, but onsite job
    elif "remote" in job_loc:
        location_score = 15.0 # Onsite preference, but remote job (flexible option)
    elif pref_loc in job_loc or job_loc in pref_loc:
        location_score = 20.0 # Exact/subset match
    else:
        # Extract city from preferred location (e.g. "San Francisco, CA" -> "San Francisco")
        pref_city = pref_loc.split(",")[0].strip()
        job_city = job_loc.split(",")[0].strip()
        if pref_city in job_loc or job_city in pref_loc:
            location_score = 20.0
        else:
            location_score = 0.0
            
    # --- 4. Freshness Bonus (Max 10 points) ---
    # Reuse the precalculated freshness score (0.0 to 1.0)
    job_freshness = job_obj.get("freshness_score", 0.5)
    freshness_score = float(job_freshness) * 10.0
    
    # Calculate overall score
    overall_score = skill_score + experience_score + location_score + freshness_score
    overall_score = max(0, min(100, round(overall_score)))
    
    return {
        "overall_score": int(overall_score),
        "breakdown": {
            "skill_match_score": round(skill_score, 1),
            "experience_fit_score": round(experience_score, 1),
            "location_match_score": round(location_score, 1),
            "freshness_bonus": round(freshness_score, 1)
        }
    }
