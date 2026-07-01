import { NextResponse } from "next/server";
import { execSync } from "child_process";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { orderID, userId = "mock-user-123", plan } = await req.json();

    // In a real app, you would call PayPal API to capture the order:
    // https://api-m.sandbox.paypal.com/v2/checkout/orders/{orderID}/capture
    
    // For this integration, we'll assume success in dev mode
    console.log(`Capturing PayPal order: ${orderID} for plan: ${plan}`);

    // Update user in DB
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
    const transSql = `INSERT INTO transactions (id, user_id, amount, currency, status, provider, provider_order_id, plan_id) 
                      VALUES ('${crypto.randomUUID()}', '${userId}', 0, 'USD', 'success', 'paypal', '${orderID}', '${plan}')`;
    try {
      execSync(`team-db "${transSql}"`);
    } catch (dbError) {
      console.error("Transaction recording failed:", dbError);
    }

    return NextResponse.json({ status: "COMPLETED" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
