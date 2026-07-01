"use client";

import { useState } from "react";
import Link from "next/link";
import { Flame, Target, CheckCircle, Calendar, TrendingUp, Zap } from "lucide-react";

export default function AccountabilityPage() {
  const [streakDays] = useState(3);
  const [weeklyGoal] = useState(5);
  const [appliedThisWeek] = useState(2);
  const [streakFreeze] = useState(true);

  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const appliedDays = [true, true, false, true, false, false, false];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900">Accountability Tracker</h1>
      <p className="mt-1 text-sm text-gray-500">
        Stay consistent. Build streaks. Land the job.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Streak card */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
              <Flame className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Current Streak</p>
              <p className="text-3xl font-bold text-gray-900">{streakDays} days</p>
            </div>
          </div>
          <div className="mt-4 flex gap-1">
            {weekDays.map((day, i) => (
              <div key={day} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={`h-8 w-8 rounded-full ${
                    appliedDays[i]
                      ? "bg-accent-green text-white"
                      : "bg-gray-100 text-gray-400"
                  } flex items-center justify-center text-xs font-bold`}
                >
                  {appliedDays[i] ? "✓" : "·"}
                </div>
                <span className="text-[10px] text-gray-400">{day}</span>
              </div>
            ))}
          </div>
          {streakFreeze && (
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700">
              <Zap className="h-3 w-3" />
              Streak Freeze active — you won&apos;t lose progress if you miss a day
            </div>
          )}
        </div>

        {/* Weekly goal */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-hirescore-100 text-hirescore-600">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Weekly Goal</p>
              <p className="text-3xl font-bold text-gray-900">
                {appliedThisWeek}/{weeklyGoal}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <div className="h-2 w-full rounded-full bg-gray-100">
              <div
                className="h-2 rounded-full bg-hirescore-500 transition-all"
                style={{ width: `${(appliedThisWeek / weeklyGoal) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-gray-500">
              {weeklyGoal - appliedThisWeek > 0
                ? `${weeklyGoal - appliedThisWeek} more applications this week`
                : "Weekly goal achieved! 🎉"}
            </p>
          </div>
        </div>

        {/* Milestones */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-accent-green">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Milestones</p>
              <p className="text-3xl font-bold text-gray-900">3/10</p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {[
              { label: "First application", done: true },
              { label: "3-day streak", done: true },
              { label: "5 applications", done: true },
              { label: "7-day streak", done: false },
              { label: "10 applications", done: false },
            ].map((m) => (
              <div key={m.label} className="flex items-center gap-2 text-xs">
                <CheckCircle
                  className={`h-4 w-4 ${m.done ? "text-accent-green" : "text-gray-300"}`}
                />
                <span className={m.done ? "text-gray-700" : "text-gray-400"}>
                  {m.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900">
          <Calendar className="h-5 w-5 text-hirescore-500" />
          Recent Activity
        </h2>
        <div className="mt-4 space-y-3">
          {[
            { action: "Applied to Senior Frontend Engineer at Vercel", time: "2 hours ago" },
            { action: "Built ATS resume for Data Engineer at Stripe", time: "Yesterday" },
            { action: "Viewed Software Engineer at Airbnb (Score: 82%)", time: "Yesterday" },
            { action: "Analyzed skill gap for Product Manager role", time: "2 days ago" },
            { action: "Applied to Backend Engineer at Notion", time: "3 days ago" },
          ].map((activity, i) => (
            <div
              key={i}
              className="flex items-start justify-between rounded-lg border border-gray-100 px-4 py-3"
            >
              <div className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-4 w-4 text-accent-green" />
                <span className="text-sm text-gray-700">{activity.action}</span>
              </div>
              <span className="shrink-0 text-xs text-gray-400">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Upgrade CTA for free users */}
      <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6">
        <div className="flex flex-col items-center text-center sm:flex-row sm:text-left">
          <div className="flex-1">
            <h3 className="text-base font-semibold text-amber-900">
              Unlock Full Accountability
            </h3>
            <p className="mt-1 text-sm text-amber-700">
              Get email reminders, streak freezes, and detailed analytics with the Pro plan.
            </p>
          </div>
          <Link
            href="/pricing"
            className="mt-4 rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-amber-700 sm:mt-0 sm:ml-4"
          >
            Upgrade for $19/mo
          </Link>
        </div>
      </div>
    </div>
  );
}