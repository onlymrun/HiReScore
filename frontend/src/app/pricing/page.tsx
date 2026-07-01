"use client";

import Link from "next/link";
import PayPalButton from "@/components/PayPalButton";
import RazorpayButton from "@/components/RazorpayButton";

const plans = [
  {
    name: "Free",
    price: 0,
    priceLabel: "$0",
    description: "Get a taste of what HiReScore can do.",
    features: [
      "5 job alerts per day",
      "Basic relevance score",
      "Job feed access",
    ],
    cta: "Current Plan",
    href: "#",
    disabled: true,
    highlighted: false,
  },
  {
    name: "Pro",
    price: 19,
    priceLabel: "$19",
    period: "/month",
    description: "Full power for serious job seekers.",
    features: [
      "Unlimited job alerts",
      "ATS-proof resume builder",
      "Full skill-gap analysis",
      "Priority sourcing (early access)",
      "Accountability tracker with streaks",
    ],
    cta: "Upgrade to Pro",
    href: "/auth/register?plan=pro",
    highlighted: true,
  },
  {
    name: "Tracker Add-on",
    price: 9,
    priceLabel: "$9",
    period: "/month",
    description: "Add accountability to any plan.",
    features: [
      "Streak tracking & milestones",
      "Weekly application goals",
      "Daily email reminders",
      "Progress analytics",
    ],
    cta: "Add On",
    href: "/auth/register?addon=tracker",
    highlighted: false,
  },
];

export default function PricingPage() {
  const handleSuccess = () => {
    alert("Payment successful! Welcome to HiReScore.");
    window.location.href = "/dashboard";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Pricing</h1>
        <p className="mt-2 text-lg text-gray-600">
          Start free. Upgrade when you need the full power.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`flex flex-col rounded-2xl border p-8 ${
              plan.highlighted
                ? "border-hirescore-500 bg-white shadow-xl ring-1 ring-hirescore-500"
                : "border-gray-200 bg-white"
            }`}
          >
            <h2 className="text-lg font-semibold text-gray-900">
              {plan.name}
            </h2>
            <p className="mt-1 text-sm text-gray-500">{plan.description}</p>
            <p className="mt-6">
              <span className="text-4xl font-bold text-gray-900">
                {plan.priceLabel}
              </span>
              {plan.period && (
                <span className="ml-1 text-sm text-gray-500">{plan.period}</span>
              )}
            </p>
            <ul className="mt-6 flex-grow space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="mt-0.5 text-hirescore-500">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            
            {plan.price > 0 ? (
              <div className="mt-8 space-y-3">
                <PayPalButton 
                  amount={plan.price} 
                  planName={plan.name} 
                  onSuccess={handleSuccess} 
                />
                <div className="relative">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-xs font-medium uppercase">
                    <span className="bg-white px-2 text-gray-500">Or</span>
                  </div>
                </div>
                <RazorpayButton 
                  amount={plan.price} 
                  planName={plan.name} 
                  onSuccess={handleSuccess} 
                />
              </div>
            ) : (
              <Link
                href={plan.href}
                className={`mt-8 block w-full rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition-colors ${
                  plan.disabled
                    ? "cursor-not-allowed bg-gray-100 text-gray-400"
                    : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
                {...(plan.disabled ? { "aria-disabled": true } : {})}
              >
                {plan.cta}
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
