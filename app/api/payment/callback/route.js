
import { verifyAndUpdatePayment } from "@/lib/payementService";
import { NextResponse } from "next/server";

const getRedirectUrl = (request, path) => {
  const baseUrl =
    process.env.NODE_ENV === "production"
      ? process.env.NEXT_PUBLIC_APP_URL
      : request.url;

  return new URL(path, baseUrl);
};

export async function POST(request) {
  try {
    const formData = await request.formData();

    const txnId =
      formData.get("txnId") ||
      formData.get("txnid");

    if (!txnId || typeof txnId !== "string") {
      return NextResponse.redirect(
        getRedirectUrl(request, "/payment/failure?reason=invalid"),
        303
      );
    }

    const result = await verifyAndUpdatePayment(txnId);

    if (result.status === "success") {
      return NextResponse.redirect(
        getRedirectUrl(
          request,
          `/payment/success?txnId=${encodeURIComponent(txnId)}`
        ),
        303
      );
    }

    return NextResponse.redirect(
      getRedirectUrl(
        request,
        `/payment/failure?reason=${encodeURIComponent(result.status)}&txnId=${encodeURIComponent(txnId)}`
      ),
      303
    );

  } catch (error) {
    console.error("PayU callback error:", error);

    return NextResponse.redirect(
      getRedirectUrl(request, "/payment/failure?reason=verification"),
      303
    );
  }
}
