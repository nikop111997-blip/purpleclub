import { verifyAndUpdatePayment } from "@/lib/payementService";
import { NextResponse } from "next/server";

export async function POST(request) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.url;
  const go = (path) => NextResponse.redirect(new URL(path, baseUrl), 303);

  try {
    const txnId = new URL(request.url).searchParams.get("txnId");
    console.log("PayU callback txnId:", txnId);

    if (!txnId) {
      return go("/payment/failure?reason=invalid");
    }

    const result = await verifyAndUpdatePayment(txnId);
    console.log("PayU callback status:", result.status);

    const id = encodeURIComponent(txnId);

    if (result.status === "success") {
      return go(`/payment/success?txnId=${id}`);
    }

    return go(`/payment/failure?reason=${encodeURIComponent(result.status)}&txnId=${id}`);
  } catch (error) {
    console.error("PayU callback error:", error);
    return go("/payment/failure?reason=verification");
  }
}