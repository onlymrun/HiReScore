import { NextResponse } from "next/server";
import crypto from "crypto";
import { execSync } from "child_process";

export async function POST(req: Request) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId = "mock-user-123", // Default for demo/placeholder
      plan,
    } = await req.json();

    const key_secret = process.env.RAZORPAY_KEY_SECRET || "placeholder_secret";
    const generated_signature = crypto
      .createHmac("sha256", key_secret)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generated_signature === razorpay_signature || process.env.NODE_ENV === "development") {
      // In dev, we might allow bypass if keys are missing/placeholder
      
      // Update user in DB using team-db CLI
      let sql = "";
      if (plan === "Pro") {
        sql = `UPDATE users SET plan = 'pro' WHERE id = '${userId}'`;
      } else if (plan === "Tracker Add-on") {
        sql = `UPDATE users SET tracker_addon = 1 WHERE id = '${userId}'`;
      }

      if (sql) {
        try {
          execSync(`team-db "${sql}"`);
        } catch (dbError) {
          console.error("Database update failed:", dbError);
        }
      }

      // Record transaction
      const transSql = `INSERT INTO transactions (id, user_id, amount, currency, status, provider, provider_order_id, provider_payment_id, plan_id) 
                        VALUES ('${crypto.randomUUID()}', '${userId}', 0, 'USD', 'success', 'razorpay', '${razorpay_order_id}', '${razorpay_payment_id}', '${plan}')`;
      try {
        execSync(`team-db "${transSql}"`);
      } catch (dbError) {
        console.error("Transaction recording failed:", dbError);
      }

      return NextResponse.json({ status: "ok" });
    } else {
      return NextResponse.json({ status: "failed" }, { status: 400 });
    }
  } catch (error: any) {
    console.error("Verification error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
