import Link from "next/link";
import { Target, Sparkles, FileText, TrendingUp, Bell } from "lucide-react";

const features = [
  {
    icon: Target,
    title: "Early Access Jobs",
    description:
      "We scrape company career pages and niche boards so you find openings before they hit LinkedIn or Indeed.",
  },
  {
    icon: Sparkles,
    title: "Relevance Scoring",
    description:
      "Every job is scored 0–100 based on your skills, experience level, and location preferences.",
  },
  {
    icon: FileText,
    title: "ATS-Proof Resumes",
    description:
      "Generate tailored, keyword-optimized resumes that pass applicant tracking systems. (Paid plan)",
  },
  {
    icon: TrendingUp,
    title: "Skill-Gap Analysis",
    description:
      "See exactly which skills you're missing for each role and how to close the gap.",
  },
  {
    icon: Bell,
    title: "Accountability Tracker",
    description:
      "Streaks, weekly goals, and application reminders keep you consistent and on schedule.",
  },
];

const pricingTiers = [
  {
    name: "Free",
    price: "$0",
    description: "Get a taste of what HiReScore can do.",
    features: [
      "5 job alerts per day",
      "Basic relevance score",
      "Job feed access",
    ],
    cta: "Get Started",
    href: "/auth/register",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/month",
    description: "Full power for serious job seekers.",
    features: [
      "Unlimited job alerts",
      "ATS-proof resume builder",
      "Full skill-gap analysis",
      "Priority sourcing",
      "Accountability tracker",
    ],
    cta: "Start Pro",
    href: "/auth/register?plan=pro",
    highlighted: true,
  },
  {
    name: "Tracker Add-on",
    price: "$9",
    period: "/month",
    description: "Standalone accountability for free users.",
    features: [
      "Streak tracking",
      "Weekly application goals",
      "Daily reminders",
      "Progress dashboard",
    ],
    cta: "Add Tracker",
    href: "/auth/register?addon=tracker",
    highlighted: false,
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-hirescore-50 via-white to-hirescore-100">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Find the job{" "}
              <span className="text-hirescore-600">before everyone else</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              HiReScore sources openings from company career pages and niche
              boards — before they hit the saturated platforms. Score each job
              by fit, build ATS-proof resumes, and close your skill gaps.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link
                href="/auth/register"
                className="rounded-lg bg-hirescore-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-hirescore-700"
              >
                Start Free
              </Link>
              <Link
                href="/dashboard"
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-base font-semibold text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
              >
                View Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900">
            Everything you need to land the right role
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-gray-200 p-6 transition-shadow hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-hirescore-100 text-hirescore-600">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900">
            Simple, transparent pricing
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-gray-600">
            Start free. Upgrade when you need the full power.
          </p>
          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {pricingTiers.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-2xl border p-8 ${
                  tier.highlighted
                    ? "border-hirescore-500 bg-white shadow-xl ring-1 ring-hirescore-500"
                    : "border-gray-200 bg-white"
                }`}
              >
                <h3 className="text-lg font-semibold text-gray-900">
                  {tier.name}
                </h3>
                <p className="mt-1 text-sm text-gray-500">{tier.description}</p>
                <p className="mt-6">
                  <span className="text-4xl font-bold text-gray-900">
                    {tier.price}
                  </span>
                  {tier.period && (
                    <span className="ml-1 text-sm text-gray-500">
                      {tier.period}
                    </span>
                  )}
                </p>
                <ul className="mt-6 space-y-3">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="mt-0.5 text-hirescore-500">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={tier.href}
                  className={`mt-8 block w-full rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition-colors ${
                    tier.highlighted
                      ? "bg-hirescore-600 text-white hover:bg-hirescore-700"
                      : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-500 sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} HiReScore. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}