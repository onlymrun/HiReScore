import os

# Configuration variables for the HiReScore Job Sourcing Pipeline
DATA_DIR = os.getenv("HIRESCORE_DATA_DIR", "/home/team/shared/hirescore/data")
JOBS_FILE_PATH = os.path.join(DATA_DIR, "jobs.json")

# LLM Configurations
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")

# Set default model
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")

# Sourcing parameters
MAX_JOBS_PER_RUN = int(os.getenv("MAX_JOBS_PER_RUN", "100"))
SCRAPE_SIMULATED_FALLBACK = os.getenv("SCRAPE_SIMULATED_FALLBACK", "True").lower() == "true"
