import json
from skill_gap import analyze_skill_gap
from scorer import calculate_relevance_score, infer_job_experience_level

# Mock job object
mock_job = {
    "id": "test-id-123",
    "title": "Senior Data Engineer",
    "company": "Supabase",
    "description": "We are looking for a Senior Data Engineer with extensive experience in Python, SQL, PostgreSQL, and Snowflake.",
    "location": "Remote (US)",
    "skills": ["Python", "SQL", "PostgreSQL", "Snowflake", "Data Engineering"],
    "freshness_score": 0.95
}

# Mock user profile
user_skills = ["Python", "SQL", "React", "TypeScript"]
user_exp = "senior"
preferred_loc = "Remote"

def test_skill_gap():
    print("=== Testing Skill Gap Analysis ===")
    res = analyze_skill_gap(user_skills, mock_job)
    print("User Skills:", user_skills)
    print("Job Skills:", mock_job["skills"])
    print("Matching Skills:", res["matching_skills"])
    print("Missing Skills:", res["missing_skills"])
    print("Match Percentage:", res["match_percentage"])
    assert "Python" in res["matching_skills"]
    assert "SQL" in res["matching_skills"]
    assert "Snowflake" in res["missing_skills"]
    print("Skill Gap test PASSED!\n")

def test_experience_inference():
    print("=== Testing Experience Inference ===")
    exp = infer_job_experience_level(mock_job)
    print("Job Title:", mock_job["title"])
    print("Inferred Experience Level:", exp)
    assert exp == "senior"
    print("Experience Inference test PASSED!\n")

def test_relevance_scoring():
    print("=== Testing Relevance Scoring ===")
    res = calculate_relevance_score(
        user_skills=user_skills,
        user_experience_level=user_exp,
        preferred_location=preferred_loc,
        job_obj=mock_job
    )
    print("Overall Score:", res["overall_score"])
    print("Breakdown:", json.dumps(res["breakdown"], indent=2))
    assert res["overall_score"] > 50
    print("Relevance Scoring test PASSED!\n")

if __name__ == "__main__":
    test_skill_gap()
    test_experience_inference()
    test_relevance_scoring()
    print("All tests PASSED successfully!")
