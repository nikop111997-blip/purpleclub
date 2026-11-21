
import { getDB } from "@/lib/db";
import { verifyAndUpdatePayment } from "@/lib/payementService";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const txnId = searchParams.get("txnId");

    if (!txnId) {
      return NextResponse.json(
        {
          success: false,
          message: "Transaction ID is required",
        },
        { status: 400 }
      );
    }

    const db = await getDB();

    const payment = await db.collection("payments").findOne({
      txnId,
    });

    if (!payment) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment not found",
        },
        { status: 404 }
      );
    }

    // Verify pending transactions with PayU
    if (["pending", "initiated"].includes(payment.status)) {
      await verifyAndUpdatePayment(txnId);
    }

    const updatedPayment = await db.collection("payments").findOne(
      { txnId },
      {
        projection: {
          txnId: 1,
          amount: 1,
          currency: 1,
          status: 1,
          productName: 1,
          createdAt: 1,
          verifiedAt: 1,
        },
      }
    );

    return NextResponse.json({
      success: true,
      payment: updatedPayment,
    });

  } catch (error) {
    console.error("Payment status error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve payment status",
      },
      { status: 500 }
    );
  }
}
