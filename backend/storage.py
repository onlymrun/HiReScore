import os
import json
import logging
import subprocess
from datetime import datetime
from config import JOBS_FILE_PATH, DATA_DIR

# Set up logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

def run_sql(sql):
    """Execute a SQL statement using team-db CLI."""
    try:
        # logging.info(f"Executing SQL: {sql[:100]}...")
        result = subprocess.run(["team-db", sql], capture_output=True, text=True, check=True)
        return json.loads(result.stdout)
    except subprocess.CalledProcessError as e:
        logging.error(f"SQL Error: {e.stderr}")
        return None
    except json.JSONDecodeError as e:
        logging.error(f"JSON Decode Error: {e}")
        return None

def ensure_data_dir_exists():
    """Ensure that the shared data directory exists and is writable."""
    if not os.path.exists(DATA_DIR):
        try:
            os.makedirs(DATA_DIR, mode=0o775, exist_ok=True)
            try:
                os.chmod(DATA_DIR, 0o775)
            except Exception as e:
                logging.warning(f"Could not chmod data directory: {e}")
        except Exception as e:
            logging.error(f"Failed to create data directory {DATA_DIR}: {e}")

def read_jobs():
    """Read jobs from the team-db (Turso) database."""
    sql = "SELECT * FROM jobs ORDER BY freshness_score DESC, posting_date DESC"
    rows = run_sql(sql)
    
    if rows is None:
        logging.warning("Failed to read jobs from database. Falling back to JSON if available.")
        return read_jobs_from_json()
    
    jobs = []
    for row in rows:
        job = dict(row)
        # Parse skills back to list
        if job.get('skills'):
            job['skills'] = job['skills'].split(',')
        else:
            job['skills'] = []
        jobs.append(job)
    
    # Also sync to JSON for backward compatibility / backup
    save_jobs_to_json(jobs)
    
    return jobs

def read_jobs_from_json():
    if not os.path.exists(JOBS_FILE_PATH):
        return []
    try:
        with open(JOBS_FILE_PATH, 'r', encoding='utf-8') as f:
            content = f.read().strip()
            if not content:
                return []
            return json.loads(content)
    except Exception as e:
        logging.error(f"Error reading jobs file: {e}")
        return []

def save_jobs_to_json(jobs_list):
    ensure_data_dir_exists()
    try:
        with open(JOBS_FILE_PATH, 'w', encoding='utf-8') as f:
            json.dump(jobs_list, f, indent=2, ensure_ascii=False)
        try:
            os.chmod(JOBS_FILE_PATH, 0o664)
        except Exception:
            pass
        return True
    except Exception as e:
        logging.error(f"Error writing jobs to JSON: {e}")
        return False

def save_jobs(jobs_list):
    """Save the jobs list to both team-db and JSON."""
    success = True
    for job in jobs_list:
        if not upsert_job(job):
            success = False
    
    # Still save to JSON as a local cache/backup
    save_jobs_to_json(jobs_list)
    
    return success

def escape_sql(val):
    if val is None:
        return "NULL"
    return "'" + str(val).replace("'", "''") + "'"

def upsert_job(job):
    """Insert or update a single job in team-db."""
    skills = job.get('skills', [])
    if isinstance(skills, list):
        skills_str = ",".join(skills)
    else:
        skills_str = str(skills)

    sql = f"""
    INSERT OR REPLACE INTO jobs (
        id, title, company, description, requirements, location, 
        source_url, posting_date, freshness_score, skills, source_name,
        updated_at
    ) VALUES (
        {escape_sql(job.get('id'))},
        {escape_sql(job.get('title'))},
        {escape_sql(job.get('company'))},
        {escape_sql(job.get('description'))},
        {escape_sql(job.get('requirements'))},
        {escape_sql(job.get('location'))},
        {escape_sql(job.get('source_url'))},
        {escape_sql(job.get('posting_date'))},
        {job.get('freshness_score', 0)},
        {escape_sql(skills_str)},
        {escape_sql(job.get('source_name'))},
        CURRENT_TIMESTAMP
    )
    """
    result = run_sql(sql)
    return result is not None

def append_and_update_jobs(new_jobs_list):
    """
    Append new jobs to the database, avoiding duplication based on job ID.
    """
    new_added = 0
    for job in new_jobs_list:
        if upsert_job(job):
            new_added += 1
    
    logging.info(f"Database update complete: Processed {len(new_jobs_list)} jobs, {new_added} successful upserts.")
    
    # Sync back to JSON
    read_jobs() 
    
    return True
