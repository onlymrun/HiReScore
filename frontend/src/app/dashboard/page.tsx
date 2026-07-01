"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Briefcase,
  TrendingUp,
  Clock,
  Award,
  Search,
  ChevronRight,
  Zap,
} from "lucide-react";
import { cn, formatScore, getScoreColor, getScoreBg } from "@/lib/utils";
import type { Job, ScoredJobsResponse } from "@/lib/api";

export default function DashboardPage() {
  const [userSkills, setUserSkills] = useState("Python, SQL, React");
  const [experience, setExperience] = useState("mid");
  const [location, setLocation] = useState("Remote");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalJobs, setTotalJobs] = useState(0);

  useEffect(() => {
    loadJobs();
  }, []);

  async function loadJobs() {
    setLoading(true);
    try {
      const skills = userSkills.split(",").map((s) => s.trim()).filter(Boolean);
      const params = new URLSearchParams();
      if (skills.length > 0) params.set("skills", skills.join(","));
      params.set("experience", experience);
      params.set("location", location);

      const res = await fetch(`/api/scoring/jobs?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch jobs");
      const data: ScoredJobsResponse = await res.json();
      setJobs(data.jobs || []);
      setTotalJobs(data.total || 0);
    } catch (err) {
      console.error("Error loading jobs:", err);
    } finally {
      setLoading(false);
    }
  }

  const streakDays = 3;
  const weeklyGoal = 5;
  const appliedThisWeek = 2;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Welcome + streak */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Hi, seeker. Here&apos;s your job search at a glance.
          </p>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white px-5 py-3 shadow-sm">
          <div className="text-center">
            <p className="text-xs text-gray-500">Streak</p>
            <p className="text-lg font-bold text-accent-amber">{streakDays}d</p>
          </div>
          <div className="h-8 w-px bg-gray-200" />
          <div className="text-center">
            <p className="text-xs text-gray-500">This Week</p>
            <p className="text-lg font-bold text-hirescore-600">
              {appliedThisWeek}/{weeklyGoal}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Sidebar — Profile Filters */}
        <div className="space-y-6 lg:col-span-1">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <Search className="h-4 w-4 text-hirescore-500" />
              Your Profile
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600">
                  Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={userSkills}
                  onChange={(e) => setUserSkills(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500"
                  placeholder="e.g. Python, React, SQL"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600">
                  Experience Level
                </label>
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500"
                >
                  <option value="junior">Junior</option>
                  <option value="mid">Mid-level</option>
                  <option value="senior">Senior</option>
                  <option value="lead">Lead</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600">
                  Preferred Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500"
                  placeholder="Remote, San Francisco, etc."
                />
              </div>

              <button
                onClick={loadJobs}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-hirescore-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-hirescore-700 disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Scoring...
                  </span>
                ) : (
                  <>
                    <Zap className="h-4 w-4" />
                    Score Jobs
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick links */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">Quick Links</h2>
            <div className="space-y-2">
              <Link
                href="/resume-builder"
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
              >
                <span>Resume Builder</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
              >
                <span>Upgrade Plan</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link
                href="/settings"
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
              >
                <span>Settings</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Main — Job Feed */}
        <div className="lg:col-span-3">
          {/* Stats cards */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-hirescore-100 text-hirescore-600">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Jobs Scored</p>
                  <p className="text-xl font-bold text-gray-900">{totalJobs}</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-accent-green">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Best Match</p>
                  <p className="text-xl font-bold text-gray-900">
                    {jobs.length > 0
                      ? formatScore(jobs[0].relevance_score ?? 0)
                      : "—"}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-accent-amber">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Skill Match Avg</p>
                  <p className="text-xl font-bold text-gray-900">
                    {jobs.length > 0
                      ? formatScore(
                          jobs.reduce(
                            (acc, j) => acc + (j.match_percentage ?? 0),
                            0
                          ) / jobs.length
                        )
                      : "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Job list */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Scored Job Feed
              </h2>
              <p className="text-xs text-gray-500">
                Sorted by relevance
              </p>
            </div>

            {loading && (
              <div className="flex items-center justify-center py-16 text-gray-400">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-hirescore-500 border-t-transparent" />
              </div>
            )}

            {!loading && jobs.length === 0 && (
              <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center text-sm text-gray-400">
                Enter your skills and click &quot;Score Jobs&quot; to see matching roles.
              </div>
            )}

            {!loading &&
              jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-base font-semibold text-gray-900">
                          {job.title}
                        </h3>
                        {job.freshness_score && job.freshness_score > 0.7 && (
                          <span className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-accent-green">
                            <Clock className="h-3 w-3" />
                            Fresh
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-gray-500">
                        {job.company}
                        {job.location ? ` · ${job.location}` : ""}
                      </p>
                    </div>

                    {/* Score badge */}
                    <div
                      className={cn(
                        "flex shrink-0 flex-col items-center rounded-lg px-4 py-2",
                        getScoreBg(job.relevance_score ?? 0)
                      )}
                    >
                      <span
                        className={cn(
                          "text-lg font-bold",
                          getScoreColor(job.relevance_score ?? 0)
                        )}
                      >
                        {formatScore(job.relevance_score ?? 0)}
                      </span>
                      <span className="text-[10px] text-gray-500">Match</span>
                    </div>
                  </div>

                  {/* Skill match bar */}
                  {job.matching_skills && job.missing_skills && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {job.matching_skills.slice(0, 5).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-accent-green"
                        >
                          ✓ {skill}
                        </span>
                      ))}
                      {job.missing_skills.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-accent-red"
                        >
                          ✗ {skill}
                        </span>
                      ))}
                      {(job.missing_skills.length > 3 ||
                        job.matching_skills.length > 5) && (
                        <span className="text-xs text-gray-400">
                          +{job.missing_skills.length + job.matching_skills.length - 8} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-3 flex items-center gap-3">
                    <a
                      href={job.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-hirescore-600 hover:text-hirescore-700"
                    >
                      View Posting →
                    </a>
                    <Link
                      href={`/resume-builder?job=${job.id}`}
                      className="text-xs font-medium text-accent-green hover:text-green-700"
                    >
                      Build Resume →
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}