import { verifyAndUpdatePayment } from "@/lib/payementService";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { txnId } = await request.json();

    if (!txnId || typeof txnId !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Transaction ID is required",
        },
        { status: 400 }
      );
    }

    const result = await verifyAndUpdatePayment(txnId);

    return NextResponse.json(result);

  } catch (error) {
    console.error("Payment verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify payment",
      },
      { status: 500 }
    );
  }
}