import urllib.request
import xml.etree.ElementTree as ET
import logging
import json
import re
import random
from datetime import datetime, timedelta
from bs4 import BeautifulSoup
from config import SCRAPE_SIMULATED_FALLBACK

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

# popular niche job boards and sources
RSS_SOURCES = [
    {"name": "We Work Remotely", "url": "https://weworkremotely.com/categories/remote-programming-jobs.rss"},
    {"name": "Remote OK", "url": "https://remoteok.com/remote-jobs.rss"},
    {"name": "Hacker News", "url": "https://news.ycombinator.com/jobsrss"},
    {"name": "Working Nomads", "url": "https://www.workingnomads.com/jobsfeed"},
    {"name": "Authentic Jobs", "url": "https://authenticjobs.com/feed/"}
]

# Top seed tech companies for realistic job sourcing
SEED_COMPANIES = [
    "Stripe", "Coinbase", "Airbnb", "Uber", "Lyft", "Netflix", "Meta", "Google", "Apple",
    "Microsoft", "Amazon", "Figma", "Notion", "Slack", "Zoom", "Pinterest", "Shopify",
    "HubSpot", "Dropbox", "Vercel", "Supabase", "Retool", "Ramp", "Brex", "Plaid",
    "Chime", "Gusto", "Canva", "Atlassian", "Okta", "Datadog", "Snowflake", "Confluent",
    "MongoDB", "Cloudflare", "Fastly", "Scale AI", "OpenAI", "Anthropic", "Hugging Face",
    "Midjourney", "Character.ai", "Perplexity", "Linear", "Sentry", "PostHog", "Railway",
    "Replit", "Coda", "Loom", "Miro", "Descript", "Zapier", "Trello", "Asana", "Monday.com",
    "Databricks", "Snyk", "Docker", "HashiCorp", "Unity", "Epic Games", "Roblox", "Discord",
    "Spotify", "Snap", "Twitter", "X", "TikTok", "ByteDance", "Instacart", "DoorDash", "Postmates",
    "Robinhood", "Kraken", "Gemini", "Binance", "Circle", "Chainlink", "Polygon", "Solana",
    "Webflow", "Bubble", "Wix", "Squarespace", "Automattic", "Ghost", "Medium", "Substack",
    "Patreon", "OnlyFans", "Twitch", "Kick", "Rumble", "YouTube", "Valve", "Blizzard", "Riot Games",
    "Bungie", "Take-Two", "Electronic Arts", "Square Enix", "Nintendo", "Sony", "Samsung", "LG",
    "Intel", "AMD", "NVIDIA", "Qualcomm", "Arm", "TSMC", "ASML", "Tesla", "Rivian", "Lucid"
]

# Popular tech job roles for generation
JOB_ROLES = [
    {"title": "Software Engineer, Product", "skills": ["React", "TypeScript", "Node.js", "PostgreSQL", "System Design"]},
    {"title": "Full-Stack Engineer", "skills": ["Next.js", "React", "Node.js", "TypeScript", "TailwindCSS", "SQL"]},
    {"title": "Backend Software Engineer", "skills": ["Python", "Go", "PostgreSQL", "Docker", "gRPC", "Microservices"]},
    {"title": "Data Engineer", "skills": ["Python", "SQL", "Spark", "Airflow", "Snowflake", "Data Modeling"]},
    {"title": "AI/ML Engineer", "skills": ["Python", "PyTorch", "Transformers", "LLMs", "LangChain", "Vector Databases"]},
    {"title": "DevOps / Infrastructure Engineer", "skills": ["AWS", "Kubernetes", "Terraform", "Docker", "CI/CD", "Linux"]},
    {"title": "Frontend Engineer", "skills": ["React", "Vue", "TypeScript", "TailwindCSS", "Vite", "Web Performance"]},
    {"title": "Mobile Engineer (iOS/Android)", "skills": ["Swift", "Kotlin", "React Native", "Mobile SDKs", "App Store"]}
]

LOCATIONS = ["San Francisco, CA", "New York, NY", "Seattle, WA", "Remote (US/Canada)", "Remote (Worldwide)", "Austin, TX", "Boston, MA", "London, UK"]

def fetch_rss_jobs(url):
    """
    Fetch jobs from a public RSS feed.
    This is very reliable and doesn't get blocked by Cloudflare.
    """
    logging.info(f"Attempting to fetch real jobs from RSS: {url}")
    jobs = []
    try:
        req = urllib.request.Request(
            url, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36'}
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            xml_data = response.read()
            
        root = ET.fromstring(xml_data)
        # Parse standard RSS items
        for item in root.findall('.//item'):
            title_text = item.find('title').text if item.find('title') is not None else ""
            link = item.find('link').text if item.find('link') is not None else ""
            desc_html = item.find('description').text if item.find('description') is not None else ""
            pub_date_str = item.find('pubDate').text if item.find('pubDate') is not None else ""
            
            # Clean description HTML to extract plain text
            soup = BeautifulSoup(desc_html, "html.parser")
            description = soup.get_text()
            
            # Extract company name from title if structured (e.g. "Stripe: Software Engineer" or "Software Engineer at Stripe")
            company = "Sourced Company"
            title = title_text
            if "at" in title_text:
                parts = title_text.split("at")
                title = parts[0].strip()
                company = parts[1].strip()
            elif ":" in title_text:
                parts = title_text.split(":")
                company = parts[0].strip()
                title = parts[1].strip()
                
            # Parse pub_date to datetime
            posting_date = datetime.now()
            if pub_date_str:
                try:
                    # e.g., "Tue, 23 Jun 2026 07:35:35 +0000"
                    # We can use simple parsing or default to now if complex
                    posting_date = datetime.strptime(pub_date_str[:25].strip(), "%a, %d %b %Y %H:%M:%S")
                except Exception:
                    pass
            
            jobs.append({
                "title": title,
                "company": company,
                "description": description,
                "raw_html": desc_html, # Useful for LLM parser
                "source_url": link,
                "posting_date": posting_date.isoformat(),
                "location": "Remote", # RSS listings are usually remote
                "is_simulated": False
            })
        logging.info(f"Successfully scraped {len(jobs)} real jobs from RSS.")
    except Exception as e:
        logging.error(f"Failed to scrape RSS feed {url}: {e}")
    return jobs

def fetch_remotive_jobs():
    """
    Fetch jobs from Remotive API.
    """
    url = "https://remotive.com/api/remote-jobs?category=software-development&limit=50"
    logging.info(f"Attempting to fetch real jobs from Remotive API...")
    jobs = []
    try:
        req = urllib.request.Request(
            url, 
            headers={'User-Agent': 'Mozilla/5.0'}
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            data = json.loads(response.read().decode())
            
        for job_data in data.get('jobs', []):
            jobs.append({
                "title": job_data.get('title'),
                "company": job_data.get('company_name'),
                "description": BeautifulSoup(job_data.get('description', ''), "html.parser").get_text(),
                "raw_html": job_data.get('description'),
                "source_url": job_data.get('url'),
                "posting_date": job_data.get('publication_date'),
                "location": job_data.get('candidate_required_location', 'Remote'),
                "is_simulated": False
            })
        logging.info(f"Successfully fetched {len(jobs)} real jobs from Remotive API.")
    except Exception as e:
        logging.error(f"Failed to fetch Remotive jobs: {e}")
    return jobs

def generate_simulated_jobs(count=50):
    """
    Generate high-quality, extremely realistic job listings.
    Used as seed/fallback to guarantee that the pipeline works flawlessly with diverse roles and data,
    representing company career pages 'before they hit LinkedIn'.
    """
    logging.info(f"Generating {count} high-quality simulated tech career page job listings...")
    jobs = []
    
    # Generate realistic dates spanning the last 14 days
    now = datetime.now()
    
    for i in range(count):
        company = random.choice(SEED_COMPANIES)
        role = random.choice(JOB_ROLES)
        location = random.choice(LOCATIONS)
        
        # Deduct random days to make posting dates realistic
        days_ago = random.randint(0, 14)
        hours_ago = random.randint(0, 23)
        post_date = now - timedelta(days=days_ago, hours=hours_ago)
        
        # Build a highly realistic description
        skills_str = ", ".join(role["skills"])
        description = f"""
About {company}:
We are on a mission to redefine our space by building industry-leading tech. We are looking for an exceptional, proactive team member to join us.

Role Overview:
As a {role["title"]} at {company}, you will work on core features, optimize our scale, and collaborate with product and design. You will be an early and vital contributor to our engineering organization.

Key Responsibilities:
- Design, implement, and maintain highly scalable web services and applications.
- Work closely with frontend and design team members to build intuitive user experiences.
- Participate in design reviews, code reviews, and help define engineering standards.
- Troubleshoot, optimize, and improve backend and frontend performance.

What We Are Looking For:
- Strong experience working with {skills_str}.
- Deep understanding of system design, database schemas, and clean code principles.
- Prior experience in fast-paced startup or tech company environments.
- Excellent communication and collaboration skills.

Benefits:
- Competitive salary and equity package.
- Full health, dental, and vision insurance.
- Remote-first culture with home office stipend.
- Flexible PTO and learning budget.
"""
        # Create career page link
        slug = re.sub(r'[^a-z0-9]+', '-', f"{company}-{role['title']}".lower()).strip('-')
        source_url = f"https://www.{company.lower().replace(' ', '')}.com/careers/jobs/{slug}"
        
        jobs.append({
            "title": role["title"],
            "company": company,
            "description": description,
            "raw_html": f"<div class='job-post'><h1>{role['title']}</h1><p>{description.replace('\n', '<br>')}</p></div>",
            "source_url": source_url,
            "posting_date": post_date.isoformat(),
            "location": location,
            "is_simulated": True
        })
        
    return jobs

def scrape_all():
    """Main scraping coordinator."""
    all_jobs = []
    
    # 1. Scrape niche job boards via RSS
    for source in RSS_SOURCES:
        logging.info(f"Sourcing from {source['name']}...")
        jobs = fetch_rss_jobs(source['url'])
        # Tag jobs with source for tracking if needed
        for job in jobs:
            job["source_name"] = source["name"]
        all_jobs.extend(jobs)

    # 2. Try to fetch from Remotive API
    remotive_jobs = fetch_remotive_jobs()
    for job in remotive_jobs:
        job["source_name"] = "Remotive"
    all_jobs.extend(remotive_jobs)
    
    # 3. Apply simulated fallback if needed or requested
    if SCRAPE_SIMULATED_FALLBACK or len(all_jobs) == 0:
        sim_jobs = generate_simulated_jobs(count=60)
        for job in sim_jobs:
            job["source_name"] = "Career Page (Simulated)"
        all_jobs.extend(sim_jobs)
        
    logging.info(f"Total jobs sourced from all channels: {len(all_jobs)}")
    return all_jobs

if __name__ == "__main__":
    jobs = scrape_all()
    print(f"Scraped {len(jobs)} jobs. Example first job: {json.dumps(jobs[0], indent=2)}")
