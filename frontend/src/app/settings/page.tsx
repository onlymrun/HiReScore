"use client";

import { useState } from "react";
import { Save, User, Bell, CreditCard } from "lucide-react";

export default function SettingsPage() {
  const [name, setName] = useState("Alex Johnson");
  const [email, setEmail] = useState("alex@example.com");
  const [skills, setSkills] = useState("Python, SQL, React, TypeScript");
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
      <p className="mt-1 text-sm text-gray-500">
        Manage your profile, preferences, and account.
      </p>

      <div className="mt-8 space-y-8">
        {/* Profile */}
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900">
            <User className="h-5 w-5 text-hirescore-500" />
            Profile
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-gray-600">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500"
              />
            </div>
          </div>
        </section>

        {/* Skills */}
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900">
            <Bell className="h-5 w-5 text-hirescore-500" />
            Skills & Preferences
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600">
                Your Skills (comma-separated)
              </label>
              <textarea
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500"
              />
            </div>
            <div className="flex items-center gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600">
                  Daily Job Alert Limit
                </label>
                <select className="mt-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500">
                  <option value="5">5 (Free)</option>
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="unlimited">Unlimited (Pro)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">
                  Email Notifications
                </label>
                <select className="mt-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-hirescore-500 focus:outline-none focus:ring-1 focus:ring-hirescore-500">
                  <option value="daily">Daily digest</option>
                  <option value="realtime">Real-time</option>
                  <option value="none">None</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Subscription */}
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900">
            <CreditCard className="h-5 w-5 text-hirescore-500" />
            Subscription
          </h2>
          <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">Free Plan</p>
              <p className="text-xs text-gray-500">
                5 job alerts per day · No resume builder
              </p>
            </div>
            <a
              href="/pricing"
              className="rounded-lg bg-hirescore-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-hirescore-700"
            >
              Upgrade
            </a>
          </div>
        </section>

        {/* Save */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-lg bg-hirescore-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-hirescore-700"
          >
            <Save className="h-4 w-4" />
            {saved ? "Saved!" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}