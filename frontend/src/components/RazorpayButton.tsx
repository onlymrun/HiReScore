"use client";

import { useState, useEffect } from "react";

interface RazorpayButtonProps {
  amount: number;
  planName: string;
  onSuccess: () => void;
}

export default function RazorpayButton({ amount, planName, onSuccess }: RazorpayButtonProps) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleRazorpay = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, provider: "razorpay" }),
      });
      const order = await res.json();

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_placeholder",
        amount: order.amount,
        currency: order.currency,
        name: "HiReScore",
        description: `Upgrade to ${planName}`,
        order_id: order.id,
        handler: async function (response: any) {
          const verifyRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...response,
              plan: planName,
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyData.status === "ok") {
            onSuccess();
          }
        },
        prefill: {
          name: "User Name",
          email: "user@example.com",
        },
        theme: {
          color: "#4F46E5",
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Razorpay payment failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleRazorpay}
      disabled={loading}
      className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
    >
      {loading ? "Processing..." : `Pay with Razorpay`}
    </button>
  );
}
