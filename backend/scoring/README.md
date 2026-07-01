# HiReScore Scoring & Analysis Engine

This microservice provides intelligent, real-time job relevance scoring and skill-gap analysis for job seekers using the HiReScore platform. 

It is designed as a standalone FastAPI service that can be run on loopback (e.g., `127.0.0.1:8000`) and called by the Next.js/React web application.

## Directory Structure

```
/home/team/shared/hirescore/backend/scoring/
├── api.py           # FastAPI service exposing endpoints
├── scorer.py        # Core relevance scoring logic (0-100 score)
├── skill_gap.py     # Clean, robust substring-matching skill gap analysis
├── test_scoring.py  # Diagnostic test script
└── README.md        # This integration guide
```

---

## Port Assignment & Integration
- The service runs on loopback port **8000** (`127.0.0.1:8000`).
- You can interact with it in Next.js either by:
  1. Proxying `/api/scoring/*` to `http://127.0.0.1:8000/*` via Next.js rewrites.
  2. Making server-side fetch calls from Next.js API Routes/Server Actions directly to `http://127.0.0.1:8000`.

---

## API Endpoints

### 1. Health Check
`GET http://127.0.0.1:8000/`

**Response:**
```json
{
  "service": "HiReScore Sourcing and Scoring Microservice",
  "status": "healthy",
  "docs_url": "/docs"
}
```

---

### 2. Get Scored & Sorted Jobs
`GET http://127.0.0.1:8000/jobs`

Returns all active jobs. If user profile query parameters are provided, it **automatically scores and sorts all jobs** in descending order of relevance.

**Query Parameters:**
- `skills` (optional, string): Comma-separated list of user skills (e.g., `skills=Python,SQL,Docker`).
- `experience` (optional, string, default: `"mid"`): User experience level (`"junior"`, `"mid"`, `"senior"`, `"lead"`).
- `location` (optional, string, default: `"Remote"`): User's preferred location (e.g., `"Remote"` or `"San Francisco"`).

**Example Request:**
`GET http://127.0.0.1:8000/jobs?skills=Python,SQL&experience=senior&location=Remote`

**Response Format:**
```json
{
  "total": 127,
  "user_query": {
    "skills": ["Python", "SQL"],
    "experience": "senior",
    "location": "Remote"
  },
  "jobs": [
    {
      "id": "9095853a011bef10eeffbbff3930a27a",
      "title": "Backend Software Engineer",
      "company": "Supabase",
      "description": "...",
      "location": "Remote",
      "skills": ["Python", "SQL", "Spark", "Airflow", "Snowflake", "System Design"],
      "freshness_score": 1.0,
      "relevance_score": 48,
      "score_breakdown": {
        "skill_match_score": 13.3,
        "experience_fit_score": 20.0,
        "location_match_score": 5.0,
        "freshness_bonus": 10.0
      },
      "matching_skills": ["Python", "SQL"],
      "missing_skills": ["Spark", "Airflow", "Snowflake", "System Design"],
      "match_percentage": 33.3
    }
  ]
}
```

---

### 3. Score a Specific Job
`POST http://127.0.0.1:8000/score`

Computes a detailed relevance score breakdown (0-100) between a user and a job. You can pass either a `job_id` (looks up in `jobs.json`) or the full raw `job` object dynamically.

**Request Payload:**
```json
{
  "skills": ["Python", "SQL", "React"],
  "experience_level": "senior",
  "preferred_location": "Remote",
  "job_id": "9095853a011bef10eeffbbff3930a27a"
}
```

**Response Format:**
```json
{
  "overall_score": 48,
  "breakdown": {
    "skill_match_score": 13.3,
    "experience_fit_score": 20.0,
    "location_match_score": 5.0,
    "freshness_bonus": 10.0
  }
}
```

---

### 4. Skill-Gap Analysis
`POST http://127.0.0.1:8000/skill-gap`

Compares user's skills against job requirements and returns exactly which skills are matching, missing, and the match percentage. Supports both `job_id` and raw dynamic `job` payload.

**Request Payload:**
```json
{
  "skills": ["Python", "SQL"],
  "job_id": "9095853a011bef10eeffbbff3930a27a"
}
```

**Response Format:**
```json
{
  "matching_skills": ["Python", "SQL"],
  "missing_skills": ["Spark", "Airflow", "Snowflake", "System Design"],
  "match_percentage": 33.3
}
```

---

## Core Algorithms & Weights

### Relevance Scoring (0-100 total)
1. **Skill Overlap (40% weight / max 40 points):** Uses Jaccard overlap on normalized skill names. Standardizes strings to match "PostgreSQL" with "postgres" and "React.js" with "React".
2. **Experience Fit (30% weight / max 30 points):** Infers job seniority level (junior/mid/senior/lead) from title & description.
   - Exact Match: `30` points.
   - Overqualified: `20-25` points.
   - Slightly Underqualified: `15` points.
   - Significantly Underqualified: `5` points.
3. **Location Match (20% weight / max 20 points):** Direct and subset checking. Remote preferences matching remote jobs get maximum score.
4. **Freshness Bonus (10% weight / max 10 points):** Directly inherits the time-decay freshness score (0.0 to 1.0) calculated by the sourcing pipeline, giving active, recently indexed jobs a critical edge.

---

## Sourcing Microservice Startup & Daemonizing

To start the server or verify it is running in background:
```bash
# Start background server
nohup uvicorn api:app --host 127.0.0.1 --port 8000 --app-dir /home/team/shared/hirescore/backend/scoring > /tmp/hirescore_scoring_api.log 2>&1 &

# Verify it is running
ss -Htln | grep :8000
```
