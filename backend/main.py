import sys
import logging
from datetime import datetime

# Import local modules
from config import MAX_JOBS_PER_RUN, JOBS_FILE_PATH
from scraper import scrape_all
from parser import parse_job
from scorer import score_jobs
from deduplicator import deduplicate_jobs
from storage import read_jobs, append_and_update_jobs

# Set up logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

def run_pipeline():
    """Run the entire job sourcing pipeline end-to-end."""
    logging.info("=========================================")
    logging.info("Starting HiReScore Job Sourcing Pipeline")
    logging.info("=========================================")
    
    # 1. Scrape raw jobs
    raw_jobs = scrape_all()
    if not raw_jobs:
        logging.warning("No jobs scraped. Exiting pipeline run.")
        return
        
    # Cap the number of jobs to parse in a single run to stay in limits
    raw_jobs = raw_jobs[:MAX_JOBS_PER_RUN]
    logging.info(f"Processing a maximum of {len(raw_jobs)} jobs for this run.")
    
    # 2. Parse raw jobs
    parsed_jobs = []
    for i, raw_job in enumerate(raw_jobs):
        logging.info(f"Parsing job {i+1}/{len(raw_jobs)}: '{raw_job.get('title')}' at '{raw_job.get('company')}'")
        try:
            parsed_job = parse_job(raw_job)
            parsed_jobs.append(parsed_job)
        except Exception as e:
            logging.error(f"Error parsing job {raw_job.get('title')}: {e}")
            
    # 3. Score jobs
    scored_jobs = score_jobs(parsed_jobs)
    
    # 4. Read existing jobs
    existing_jobs = read_jobs()
    logging.info(f"Read {len(existing_jobs)} existing jobs from database.")
    
    # 5. Deduplicate jobs
    unique_new_jobs = deduplicate_jobs(scored_jobs, existing_jobs)
    logging.info(f"Found {len(unique_new_jobs)} brand new unique jobs after deduplication.")
    
    # 6. Store jobs
    if unique_new_jobs:
        success = append_and_update_jobs(unique_new_jobs)
        if success:
            logging.info(f"Successfully added {len(unique_new_jobs)} new jobs to {JOBS_FILE_PATH}")
        else:
            logging.error("Failed to save new jobs to storage.")
    else:
        # If no new jobs, still run an update on existing freshness scores to keep them accurate!
        logging.info("No new jobs found. Updating freshness scores of existing jobs...")
        updated_existing = score_jobs(existing_jobs)
        append_and_update_jobs(updated_existing)
        
    logging.info("Pipeline run finished successfully.")

if __name__ == "__main__":
    run_pipeline()
