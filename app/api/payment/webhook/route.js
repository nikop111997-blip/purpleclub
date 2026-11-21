
import { getDB } from "@/lib/db";
import { verifyAndUpdatePayment } from "@/lib/payementService";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const rawBody = await request.text();

    let payload;

    try {
      // PayU v2 sends JSON in this notification,
      // even when Content-Type says form-urlencoded.
      payload = JSON.parse(rawBody);
    } catch {
      // Support traditional form-encoded notifications too.
      payload = Object.fromEntries(
        new URLSearchParams(rawBody)
      );
    }

    const txnId = payload.txnId || payload.txnid;

    if (!txnId || typeof txnId !== "string") {
      return NextResponse.json(
        { success: false, message: "Transaction ID missing" },
        { status: 400 }
      );
    }

    const db = await getDB();

    const payment = await db.collection("payments").findOne({
      txnId,
    });

    if (!payment) {
      return NextResponse.json(
        { success: false, message: "Transaction not found" },
        { status: 404 }
      );
    }

    // PayU v2 notification is only a trigger.
    // Verify the actual transaction directly with PayU.
    const result = await verifyAndUpdatePayment(txnId);

    console.log("PayU webhook processed:", {
      txnId,
      notificationStatus: payload.status,
      verifiedStatus: result.status,
    });

    return NextResponse.json({
      success: true,
      received: true,
      status: result.status,
    });

  } catch (error) {
    console.error("PayU webhook error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Webhook processing failed",
      },
      { status: 500 }
    );
  }
}
