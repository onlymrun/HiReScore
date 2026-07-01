import re
import logging
from difflib import SequenceMatcher

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

def clean_title(title):
    """
    Clean job title for robust fuzzy matching by converting to lowercase,
    removing punctuation, and stripping common seniority or non-role qualifiers.
    """
    if not title:
        return ""
    # Lowercase
    t = title.lower()
    # Remove punctuation
    t = re.sub(r'[^\w\s\+]', ' ', t)
    # Remove common qualifiers that don't change the core role
    qualifiers = [
        r'\bsenior\b', r'\bsr\b', r'\bjunior\b', r'\bjr\b', r'\blead\b', r'\bprincipal\b',
        r'\bstaff\b', r'\bii\b', r'\biii\b', r'\biv\b', r'\bpart\s*time\b', r'\bfull\s*time\b',
        r'\bcontract\b', r'\bremote\b', r'\bhybrid\b', r'\bonsite\b'
    ]
    for q in qualifiers:
        t = re.sub(q, ' ', t)
        
    # Standardize spaces
    t = re.sub(r'\s+', ' ', t).strip()
    return t

def clean_company(company):
    """Clean company name for matching (lowercase, strip Inc, LLC, etc.)"""
    if not company:
        return ""
    c = company.lower()
    c = re.sub(r'\b(inc|llc|ltd|co|corp|corporation|gmbh|sa|pvt|pty)\b', '', c)
    c = re.sub(r'[^\w\s]', ' ', c)
    c = re.sub(r'\s+', ' ', c).strip()
    return c

def string_similarity(a, b):
    """Return similarity ratio [0.0 - 1.0] of two strings using difflib."""
    return SequenceMatcher(None, a, b).ratio()

def is_duplicate(job_a, job_b, similarity_threshold=0.85):
    """
    Check if two jobs are duplicates based on clean company name matching
    and fuzzy title similarity.
    """
    comp_a = clean_company(job_a.get("company", ""))
    comp_b = clean_company(job_b.get("company", ""))
    
    # If company names are totally different, they can't be duplicates
    if not comp_a or not comp_b:
        return False
        
    company_sim = string_similarity(comp_a, comp_b)
    if company_sim < 0.8: # Pretty strict company name matching
        return False
        
    title_a = clean_title(job_a.get("title", ""))
    title_b = clean_title(job_b.get("title", ""))
    
    if not title_a or not title_b:
        return False
        
    # Exact match on cleaned titles
    if title_a == title_b:
        return True
        
    # Fuzzy match on cleaned titles
    title_sim = string_similarity(title_a, title_b)
    return title_sim >= similarity_threshold

def deduplicate_jobs(new_jobs, existing_jobs):
    """
    Filter out duplicates from new_jobs list by comparing against
    existing_jobs AND deduplicating within the new_jobs list itself.
    """
    unique_new_jobs = []
    
    # First, deduplicate new_jobs against themselves
    for job in new_jobs:
        # Check if already added to unique_new_jobs
        dup_in_new = False
        for added_job in unique_new_jobs:
            if is_duplicate(job, added_job):
                dup_in_new = True
                break
                
        if dup_in_new:
            continue
            
        # Check if already exists in database
        dup_in_existing = False
        for ext_job in existing_jobs:
            if is_duplicate(job, ext_job):
                dup_in_existing = True
                break
                
        if not dup_in_existing:
            unique_new_jobs.append(job)
            
    logging.info(f"Deduplication completed: Filtered out {len(new_jobs) - len(unique_new_jobs)} duplicate postings.")
    return unique_new_jobs

if __name__ == "__main__":
    # Self test
    j1 = {"title": "Senior Software Engineer (Remote)", "company": "Stripe, Inc."}
    j2 = {"title": "Software Engineer II", "company": "Stripe"}
    j3 = {"title": "Backend Developer", "company": "Coinbase LLC"}
    
    print(f"Should be True (Stripe jobs): {is_duplicate(j1, j2)}")
    print(f"Should be False (Different companies): {is_duplicate(j1, j3)}")
