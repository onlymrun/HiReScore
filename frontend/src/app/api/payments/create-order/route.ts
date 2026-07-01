import { NextResponse } from "next/server";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "placeholder_secret",
});

export async function POST(req: Request) {
  try {
    const { amount, currency = "USD", provider } = await req.json();

    if (provider === "razorpay") {
      const options = {
        amount: amount * 100, // amount in the smallest currency unit
        currency,
        receipt: `receipt_${Date.now()}`,
      };
      const order = await razorpay.orders.create(options);
      return NextResponse.json(order);
    } 
    
    if (provider === "paypal") {
      // For PayPal, we mock the order creation if no real logic is provided
      // In production, this would call the PayPal REST API
      return NextResponse.json({ id: `PAYPAL_MOCK_${Date.now()}` });
    }

    return NextResponse.json({ error: "Invalid provider" }, { status: 400 });
  } catch (error: any) {
    console.error("Payment creation error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
