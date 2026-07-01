import { NextRequest, NextResponse } from "next/server";

const SCORING_API_URL = process.env.NEXT_PUBLIC_SCORING_API_URL || "http://127.0.0.1:8000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const res = await fetch(`${SCORING_API_URL}/skill-gap`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `Scoring API error: ${res.statusText}` },
        { status: res.status }
      );
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error("Error proxying skill-gap request:", err);
    return NextResponse.json(
      { error: "Scoring API unavailable" },
      { status: 503 }
    );
  }
}