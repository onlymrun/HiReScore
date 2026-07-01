import time
import logging
from main import run_pipeline

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[
        logging.FileHandler("/tmp/hirescore_scheduler.log"),
        logging.StreamHandler()
    ]
)

def start_scheduler():
    logging.info("Starting HiReScore Hourly Sourcing Scheduler...")
    
    # Run interval in seconds (1 hour = 3600 seconds)
    INTERVAL = 3600
    
    while True:
        start_time = time.time()
        logging.info("--- Hourly Sourcing Pipeline Triggered ---")
        try:
            run_pipeline()
        except Exception as e:
            logging.error(f"Scheduler encountered an error during pipeline run: {e}")
            
        # Calculate time spent on the run
        elapsed = time.time() - start_time
        logging.info(f"Pipeline run completed in {elapsed:.2f} seconds.")
        
        # Calculate how long to sleep
        sleep_time = max(10, INTERVAL - elapsed)
        logging.info(f"Sleeping for {sleep_time:.2f} seconds until next run.")
        time.sleep(sleep_time)

if __name__ == "__main__":
    start_scheduler()
