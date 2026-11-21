
import { getDB } from "@/lib/db";
import { verifyAndUpdatePayment } from "@/lib/payementService";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    // Protect this endpoint with a secret
    const authHeader = request.headers.get("authorization");

    if (
      !process.env.CRON_SECRET ||
      authHeader !== `Bearer ${process.env.CRON_SECRET}`
    ) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    const db = await getDB();

    // Only check older pending transactions.
    // Avoid checking transactions currently being created.
    const pendingPayments = await db
      .collection("payments")
      .find({
        status: "pending",
        createdAt: {
          $lt: new Date(Date.now() - 2 * 60 * 1000),
        },
      })
      .limit(50)
      .toArray();

    const results = [];

    for (const payment of pendingPayments) {
      try {
        const result = await verifyAndUpdatePayment(
          payment.txnId
        );

        results.push({
          txnId: payment.txnId,
          status: result.status,
        });

      } catch (error) {
        console.error(
          "Reconciliation failed:",
          payment.txnId,
          error.message
        );

        results.push({
          txnId: payment.txnId,
          status: "verification_error",
        });
      }
    }

    return NextResponse.json({
      success: true,
      checked: results.length,
      results,
    });

  } catch (error) {
    console.error("Reconciliation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Reconciliation failed",
      },
      { status: 500 }
    );
  }
}
