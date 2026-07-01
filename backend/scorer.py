from datetime import datetime
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

def calculate_freshness_score(posting_date_str):
    """
    Calculate freshness score between 0.0 and 1.0 based on how recently
    the job was posted. 
    Formula: exponential decay or clean linear decay based on age.
    """
    if not posting_date_str:
        return 0.5 # Default score for jobs with unknown posting dates
        
    try:
        # Parse ISO 8601 string
        post_date = datetime.fromisoformat(posting_date_str)
        now = datetime.now()
        
        # Calculate time difference in days
        delta = now - post_date
        age_days = max(0, delta.days + (delta.seconds / 86400.0))
        
        # Apply decay: 
        # Age <= 1 day: close to 1.0
        # Age 3 days: ~0.8
        # Age 7 days: ~0.5
        # Age 14 days: ~0.1
        # Age > 30 days: 0.01
        if age_days <= 1:
            score = 1.0 - (age_days * 0.1) # 1.0 down to 0.9
        elif age_days <= 7:
            score = 0.9 - ((age_days - 1) * 0.06) # 0.9 down to 0.54
        elif age_days <= 14:
            score = 0.54 - ((age_days - 7) * 0.05) # 0.54 down to 0.19
        elif age_days <= 30:
            score = 0.19 - ((age_days - 14) * 0.01) # 0.19 down to 0.03
        else:
            score = 0.01
            
        return max(0.01, min(1.0, round(score, 3)))
    except Exception as e:
        logging.error(f"Error calculating freshness score for date '{posting_date_str}': {e}")
        return 0.5

def score_jobs(jobs_list):
    """Calculate and assign freshness scores to all jobs in the list."""
    scored_count = 0
    for job in jobs_list:
        job["freshness_score"] = calculate_freshness_score(job.get("posting_date"))
        scored_count += 1
        
    logging.info(f"Assigned freshness scores to {scored_count} jobs.")
    return jobs_list

if __name__ == "__main__":
    from datetime import timedelta
    now_str = datetime.now().isoformat()
    three_days_ago_str = (datetime.now() - timedelta(days=3)).isoformat()
    ten_days_ago_str = (datetime.now() - timedelta(days=10)).isoformat()
    
    print(f"Now score (expecting ~1.0): {calculate_freshness_score(now_str)}")
    print(f"3 days ago score (expecting ~0.78): {calculate_freshness_score(three_days_ago_str)}")
    print(f"10 days ago score (expecting ~0.39): {calculate_freshness_score(ten_days_ago_str)}")
