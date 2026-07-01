import os
import json
import re
import logging
import requests
import hashlib
from config import OPENAI_API_KEY, GEMINI_API_KEY, ANTHROPIC_API_KEY, LLM_MODEL

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

# Common skill keywords to extract using heuristic fallback when LLM is offline
COMMON_SKILLS = [
    "Python", "JavaScript", "TypeScript", "React", "Next.js", "Vue", "Angular", "Node.js", 
    "Express", "Django", "Flask", "FastAPI", "Ruby on Rails", "Go", "Golang", "Java", "Spring",
    "C++", "C#", "Rust", "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch",
    "GraphQL", "REST API", "Docker", "Kubernetes", "AWS", "Azure", "GCP", "Terraform",
    "CI/CD", "Git", "GitHub", "HTML", "CSS", "TailwindCSS", "Sass", "Webpack", "Vite",
    "PyTorch", "TensorFlow", "Scikit-Learn", "Machine Learning", "Deep Learning", "LLM", 
    "NLP", "Prompt Engineering", "Spark", "Hadoop", "Airflow", "Snowflake", "Data Engineering",
    "System Design", "Microservices", "Agile", "Scrum", "TDD", "Unit Testing", "Playwright"
]

def parse_with_openai(raw_text):
    """Call OpenAI Chat Completions API with raw_text."""
    if not OPENAI_API_KEY:
        return None
    
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {OPENAI_API_KEY}"
    }
    
    prompt = f"""
Analyze the following job posting and extract structured details. Return ONLY a valid JSON object matching this schema:
{{
  "title": "Cleaned Job Title",
  "requirements": "A markdown bulleted list of core requirements (max 5 key requirements)",
  "location": "Extract location (e.g. 'San Francisco, CA', 'Remote', 'Remote (US)')",
  "skills": ["Skill1", "Skill2", "Skill3", "Skill4", "Skill5"]
}}

Job Posting:
\"\"\"
{raw_text[:4000]}
\"\"\"
"""
    
    data = {
        "model": LLM_MODEL if "gpt" in LLM_MODEL else "gpt-4o-mini",
        "response_format": { "type": "json_object" },
        "messages": [
            {"role": "system", "content": "You are an expert ATS (Applicant Tracking System) parser that extracts structured fields from job descriptions."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.1
    }
    
    try:
        response = requests.post("https://api.openai.com/v1/chat/completions", headers=headers, json=data, timeout=15)
        response.raise_for_status()
        result = response.json()
        content = result['choices'][0]['message']['content']
        return json.loads(content)
    except Exception as e:
        logging.error(f"OpenAI parsing failed: {e}")
        return None

def parse_with_gemini(raw_text):
    """Call Google Gemini API with raw_text."""
    if not GEMINI_API_KEY:
        return None
    
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"
    headers = {"Content-Type": "application/json"}
    
    prompt = f"""
Analyze the following job posting and extract structured details. Return ONLY a valid JSON object matching this schema (do not wrap in markdown code blocks):
{{
  "title": "Cleaned Job Title",
  "requirements": "A markdown bulleted list of core requirements (max 5 key requirements)",
  "location": "Extract location (e.g. 'San Francisco, CA', 'Remote', 'Remote (US)')",
  "skills": ["Skill1", "Skill2", "Skill3", "Skill4", "Skill5"]
}}

Job Posting:
{raw_text[:4000]}
"""
    
    data = {
        "contents": [{
            "parts": [{"text": prompt}]
        }],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.1
        }
    }
    
    try:
        response = requests.post(url, headers=headers, json=data, timeout=15)
        response.raise_for_status()
        result = response.json()
        content = result['candidates'][0]['content']['parts'][0]['text']
        return json.loads(content)
    except Exception as e:
        logging.error(f"Gemini parsing failed: {e}")
        return None

def parse_with_heuristics(job_data):
    """
    Fallback rule-based parser that uses heuristics and regex
    to extract structured requirements and skills from job description text.
    """
    desc = job_data.get("description", "")
    title = job_data.get("title", "")
    location = job_data.get("location", "Remote")
    
    # 1. Extract Skills via Keyword matching
    extracted_skills = []
    desc_lower = desc.lower()
    for skill in COMMON_SKILLS:
        # Use regex to match exact word boundaries, e.g. \bpython\b
        pattern = r'\b' + re.escape(skill.lower()) + r'\b'
        # Special cases like C++ and C#
        if skill == "C++":
            pattern = r'c\+\+'
        elif skill == "C#":
            pattern = r'c\#'
            
        if re.search(pattern, desc_lower):
            extracted_skills.append(skill)
            
    # Cap at 8 key skills
    extracted_skills = extracted_skills[:8]
    if not extracted_skills:
        # Default skills based on role keyword in title
        title_lower = title.lower()
        if "data" in title_lower:
            extracted_skills = ["Python", "SQL", "Spark", "Snowflake"]
        elif "frontend" in title_lower or "react" in title_lower:
            extracted_skills = ["JavaScript", "TypeScript", "React", "HTML", "CSS"]
        elif "ml" in title_lower or "ai" in title_lower or "machine" in title_lower:
            extracted_skills = ["Python", "PyTorch", "LLMs", "Machine Learning"]
        else:
            extracted_skills = ["Software Engineering", "System Design", "Agile"]

    # 2. Extract Requirements (Heuristics)
    requirements_bullets = []
    # Try to find a bulleted list or a "Requirements" section
    lines = desc.split("\n")
    in_requirements_section = False
    
    for line in lines:
        line_stripped = line.strip()
        if not line_stripped:
            continue
            
        # Check if we are entering a requirements section
        if any(kw in line_stripped.lower() for kw in ["requirements", "what you need", "qualifications", "what we are looking for", "experience"]):
            in_requirements_section = True
            continue
            
        # If we find another header, stop the section
        if in_requirements_section and (line_stripped.endswith(":") or len(line_stripped) < 25) and not (line_stripped.startswith("-") or line_stripped.startswith("*") or line_stripped.startswith("•")):
            # Only stop if we have found some bullets
            if len(requirements_bullets) >= 3:
                break
                
        # Capture bullets
        if in_requirements_section:
            if line_stripped.startswith("-") or line_stripped.startswith("*") or line_stripped.startswith("•") or (line_stripped[0].isdigit() if line_stripped else False):
                requirements_bullets.append(line_stripped)
            elif len(line_stripped) > 40 and len(requirements_bullets) < 5:
                # Add long sentences as requirements
                requirements_bullets.append(f"- {line_stripped}")
                
        if len(requirements_bullets) >= 5:
            break
            
    # If we couldn't find structured requirements, extract some paragraphs
    if not requirements_bullets:
        for line in lines:
            if len(line.strip()) > 50 and not line.strip().startswith("About"):
                requirements_bullets.append(f"- {line.strip()}")
                if len(requirements_bullets) >= 4:
                    break
                    
    requirements_str = "\n".join(requirements_bullets[:5])
    if not requirements_str:
        requirements_str = "- Strong background in software engineering\n- Prior experience in tech or product environments\n- Passion for building high-quality products"

    return {
        "title": title,
        "requirements": requirements_str,
        "location": location,
        "skills": extracted_skills
    }

def parse_job(job_data):
    """
    Analyze a job description and extract structured skills, requirements, and metadata.
    Coordinates LLM call with a guaranteed rule-based fallback.
    """
    desc = job_data.get("description", "")
    parsed = None
    
    # Try OpenAI
    if OPENAI_API_KEY:
        logging.info(f"Attempting OpenAI parse for job: {job_data.get('title')} at {job_data.get('company')}")
        parsed = parse_with_openai(desc)
        
    # Try Gemini if OpenAI is not available
    if not parsed and GEMINI_API_KEY:
        logging.info(f"Attempting Gemini parse for job: {job_data.get('title')} at {job_data.get('company')}")
        parsed = parse_with_gemini(desc)
        
    # Fallback to heuristics
    if not parsed:
        logging.info(f"Using heuristic parser for job: {job_data.get('title')} at {job_data.get('company')}")
        parsed = parse_with_heuristics(job_data)
        
    # Merge and format final job dictionary
    final_job = {
        "title": parsed.get("title", job_data.get("title")),
        "company": job_data.get("company"),
        "description": job_data.get("description"),
        "requirements": parsed.get("requirements", ""),
        "location": parsed.get("location", job_data.get("location", "Remote")),
        "source_url": job_data.get("source_url"),
        "posting_date": job_data.get("posting_date"),
        "skills": parsed.get("skills", []),
        "is_simulated": job_data.get("is_simulated", False)
    }
    
    # Generate deterministic unique ID for the job based on title, company, and source_url
    unique_str = f"{final_job['title'].lower()}|{final_job['company'].lower()}|{final_job['source_url'].lower()}"
    final_job["id"] = hashlib.md5(unique_str.encode('utf-8')).hexdigest()
    
    return final_job

if __name__ == "__main__":
    # Test heuristic parser
    test_desc = """
    We are looking for a Senior Developer.
    Requirements:
    - 5+ years of experience with Python and Go.
    - Strong database skills with PostgreSQL.
    - Docker and Kubernetes deployment experience is a big plus.
    """
    test_job = {
        "title": "Senior Developer",
        "company": "Test Company",
        "description": test_desc,
        "location": "Remote US"
    }
    res = parse_job(test_job)
    print(json.dumps(res, indent=2))
