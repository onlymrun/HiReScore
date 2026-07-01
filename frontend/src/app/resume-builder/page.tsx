"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, Sparkles, Download, ArrowLeft, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const JOB_TEMPLATES = [
  {
    id: "1",
    title: "Software Engineer",
    company: "TechCorp",
    skills: ["Python", "React", "AWS", "Docker", "PostgreSQL"],
  },
  {
    id: "2",
    title: "Data Scientist",
    company: "DataCo",
    skills: ["Python", "SQL", "Machine Learning", "TensorFlow", "Statistics"],
  },
  {
    id: "3",
    title: "Product Manager",
    company: "ProductInc",
    skills: ["Agile", "Roadmapping", "SQL", "A/B Testing", "Stakeholder Management"],
  },
];

export default function ResumeBuilderPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [experience, setExperience] = useState("");
  const [skills, setSkills] = useState("");
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [isPro, setIsPro] = useState(false); // TODO: Check user's plan

  function handleGenerate() {
    if (!isPro) return;
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
    }, 2000);
  }

  // If not Pro, show an upgrade gate
  if (!isPro) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
          <Lock className="h-8 w-8 text-gray-400" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Resume Builder</h1>
        <p className="mt-3 text-sm text-gray-500">
          Generate ATS-optimized resumes tailored to each job. This is a{" "}
          <strong>Pro</strong> feature.
        </p>
        <Link
          href="/pricing"
          className="mt-8 rounded-lg bg-hirescore-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-hirescore-700"
        >
          Upgrade to Pro — $19/mo
        </Link>
        <Link
          href="/dashboard"
          className="mt-4 text-sm text-gray-500 underline hover:text-gray-700"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/dashboard"
        className="mb-6 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-hirescore-100 text-hirescore-600">
          <FileText className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            ATS-Proof Resume Builder
          </h1>
          <p className="text-sm text-gray-500">
            Tailor your resume to land interviews — keyword-optimized for each role.
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        {/* Left — Form */}
        <div className="space-y-6 lg:col-span-3">
          {/* Select target job */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">
              1. Select Target Job
            </h2>
            <div className="grid gap-2 sm:grid-cols-3">
              {JOB_TEMPLATES.map((job) => (
                <button
                  key={job.id}
                  onClick={() => setSelectedJob(job.id)}
                  className={cn(
                    "rounded-lg border p-3 text-left text-sm transition-colors",
                    selectedJob === job.id
                      ? "border-hirescore-500 bg-hirescore-50"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <p className="font-medium text-gray-900">{job.title}</p>
                  <p className="text-xs text-gray-500">{job.company}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {job.skills.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-600"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Personal info */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">
              2. Your Information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-gray-600">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500"
                  placeholder="Alex Johnson"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500"
                  placeholder="alex@example.com"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">
                  Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>
          </div>

          {/* Experience */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">
              3. Work Experience
            </h2>
            <textarea
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              rows={6}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500"
              placeholder={`Paste or describe your work experience...\n\nExample:\nCompany ABC — Software Engineer (2020–Present)\n- Built REST APIs serving 1M+ requests/day\n- Led migration from monolith to microservices`}
            />
          </div>

          {/* Skills */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">
              4. Skills & Technologies
            </h2>
            <textarea
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500"
              placeholder="Python, React, AWS, Docker, PostgreSQL..."
            />
          </div>

          {/* Generate */}
          <button
            onClick={handleGenerate}
            disabled={generating || !selectedJob}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-hirescore-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-hirescore-700 disabled:opacity-50"
          >
            {generating ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate ATS-Optimized Resume
              </>
            )}
          </button>
        </div>

        {/* Right — Preview */}
        <div className="lg:col-span-2">
          <div className="sticky top-20 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FileText className="h-4 w-4 text-hirescore-500" />
              Preview
            </h2>

            {!generated && (
              <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-gray-400">
                <FileText className="mb-3 h-12 w-12 text-gray-200" />
                Fill in your details and click generate to see your optimized resume.
              </div>
            )}

            {generated && (
              <div className="space-y-4">
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-center text-sm text-accent-green">
                  ✓ Resume generated with keyword optimization
                </div>

                {/* Mini preview */}
                <div className="rounded-lg border border-gray-200 bg-white p-4 text-xs leading-relaxed text-gray-700">
                  <p className="text-base font-bold text-gray-900">
                    {name || "Alex Johnson"}
                  </p>
                  <p className="text-gray-500">
                    {email || "alex@example.com"} | {phone || "+1 (555) 123-4567"}
                  </p>
                  <hr className="my-2" />
                  <p className="font-semibold">Professional Summary</p>
                  <p className="mt-1">
                    Results-driven software engineer with 5+ years of experience
                    building scalable systems...
                  </p>
                  <hr className="my-2" />
                  <p className="font-semibold">Key Skills</p>
                  <p className="mt-1">
                    Python · React · AWS · Docker · PostgreSQL · TypeScript · CI/CD
                  </p>
                  <hr className="my-2" />
                  <p className="font-semibold">Experience</p>
                  <p className="mt-1">
                    Senior Software Engineer — TechCorp (2022–Present)
                  </p>
                  <p className="mt-1">
                    Software Engineer — StartupXYZ (2019–2022)
                  </p>
                </div>

                <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50">
                  <Download className="h-4 w-4" />
                  Download PDF
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}