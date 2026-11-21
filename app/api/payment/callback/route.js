import { verifyAndUpdatePayment } from "@/lib/payementService";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const formData = await request.formData();

    const txnId =
      formData.get("txnId") ||
      formData.get("txnid");

    if (!txnId || typeof txnId !== "string") {
      return NextResponse.redirect(
        new URL("/payment/failure?reason=invalid", request.url),
        303
      );
    }

    // Always verify directly with PayU
    const result = await verifyAndUpdatePayment(txnId);

    if (result.status === "success") {
      return NextResponse.redirect(
        new URL(
          `/payment/success?txnId=${encodeURIComponent(txnId)}`,
          request.url
        ),
        303
      );
    }

    return NextResponse.redirect(
      new URL(
        `/payment/failure?reason=${result.status}&txnId=${encodeURIComponent(txnId)}`,
        request.url
      ),
      303
    );

  } catch (error) {
    console.error("PayU callback error:", error);

    return NextResponse.redirect(
      new URL("/payment/failure?reason=verification", request.url),
      303
    );
  }
}