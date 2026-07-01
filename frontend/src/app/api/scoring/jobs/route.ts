import { NextRequest, NextResponse } from "next/server";

const SCORING_API_URL = process.env.NEXT_PUBLIC_SCORING_API_URL || "http://127.0.0.1:8000";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const skills = searchParams.get("skills") || "";
  const experience = searchParams.get("experience") || "";
  const location = searchParams.get("location") || "";

  try {
    const params = new URLSearchParams();
    if (skills) params.set("skills", skills);
    if (experience) params.set("experience", experience);
    if (location) params.set("location", location);

    const query = params.toString();
    const url = `${SCORING_API_URL}/jobs${query ? `?${query}` : ""}`;

    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) {
      return NextResponse.json(
        { error: `Scoring API error: ${res.statusText}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error("Error proxying to scoring API:", err);
    // Fallback: return raw jobs from the JSON file without scores
    const { readFileSync } = await import("fs");
    const { join } = await import("path");
    const jobsPath = join(process.cwd(), "..", "data", "jobs.json");
    try {
      const raw = readFileSync(jobsPath, "utf-8");
      const jobs = JSON.parse(raw);
      return NextResponse.json({ total: jobs.length, jobs });
    } catch {
      return NextResponse.json(
        { error: "Scoring API unavailable and no fallback data found" },
        { status: 503 }
      );
    }
  }
}
