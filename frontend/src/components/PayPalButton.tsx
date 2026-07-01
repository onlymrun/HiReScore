"use client";

import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";

interface PayPalButtonProps {
  amount: number;
  planName: string;
  onSuccess: () => void;
}

export default function PayPalButton({ amount, planName, onSuccess }: PayPalButtonProps) {
  return (
    <PayPalScriptProvider options={{ "client-id": process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "sb" }}>
      <PayPalButtons
        style={{ layout: "horizontal", height: 40 }}
        createOrder={async () => {
          const res = await fetch("/api/payments/create-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ amount, provider: "paypal" }),
          });
          const data = await res.json();
          return data.id;
        }}
        onApprove={async (data) => {
          const res = await fetch("/api/payments/paypal/capture", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderID: data.orderID,
              plan: planName,
            }),
          });
          const captureData = await res.json();
          if (captureData.status === "COMPLETED") {
            onSuccess();
          }
        }}
      />
    </PayPalScriptProvider>
  );
}
