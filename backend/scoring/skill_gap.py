import re

def normalize_skill(skill):
    """Normalize a skill name for robust string matching."""
    if not skill:
        return ""
    s = skill.lower().strip()
    # Remove common suffixes like .js or js
    s = re.sub(r'\.js$', '', s)
    s = re.sub(r'\s+js$', '', s)
    s = re.sub(r'[^a-z0-9\+\#]', '', s) # Keep c++ and c#
    return s

def analyze_skill_gap(user_skills, job_obj):
    """
    Perform a robust skill gap analysis between user skills and job's extracted skills.
    
    Args:
        user_skills (list): List of strings representing user's skills.
        job_obj (dict): Job dictionary, containing at least the 'skills' field (list of strings).
        
    Returns:
        dict: {
            "matching_skills": list of matching skills (original job skill capitalization),
            "missing_skills": list of missing skills (original job skill capitalization),
            "match_percentage": float (percentage of matching skills out of total job skills)
        }
    """
    job_skills = job_obj.get("skills", [])
    if not isinstance(job_skills, list):
        job_skills = []
        
    if not job_skills:
        # If the job has no extracted skills, match is 100% (no missing skills)
        return {
            "matching_skills": [],
            "missing_skills": [],
            "match_percentage": 100.0
        }
        
    normalized_user = {normalize_skill(s) for s in user_skills if normalize_skill(s)}
    
    matching_skills = []
    missing_skills = []
    
    for js in job_skills:
        norm_js = normalize_skill(js)
        # Check if normalized job skill is in normalized user skills, 
        # or if any of the user's normalized skills are a substring of the job skill (e.g. "postgresql" and "postgres")
        is_matched = False
        if norm_js in normalized_user:
            is_matched = True
        else:
            for us in normalized_user:
                if us in norm_js or norm_js in us:
                    is_matched = True
                    break
                    
        if is_matched:
            matching_skills.append(js)
        else:
            missing_skills.append(js)
            
    match_percentage = len(matching_skills) / len(job_skills) * 100.0 if job_skills else 100.0
    
    return {
        "matching_skills": matching_skills,
        "missing_skills": missing_skills,
        "match_percentage": round(match_percentage, 1)
    }
