import { getDB } from "@/lib/db";
import { verifyAndUpdatePayment } from "@/lib/payementService";
import { NextResponse } from "next/server";

async function handleCallback(request) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.url;
  const go = (path) => NextResponse.redirect(new URL(path, baseUrl), 303);

  const txnId = new URL(request.url).searchParams.get("txnId");
  console.log("PayU callback:", request.method, txnId);

  if (!txnId) return go("/payment/failure?reason=invalid");

  const id = encodeURIComponent(txnId);
  let status;

  try {
    const result = await verifyAndUpdatePayment(txnId);
    console.log("Verify result:", result);
    status = result?.status;
  } catch (error) {
    console.error("PayU callback error:", error);
  }

  // Check the database, waiting briefly if the webhook is still working
  try {
    const db = await getDB();

    for (let i = 0; i < 5 && status !== "success"; i++) {
      const payment = await db.collection("payments").findOne({ txnId });
      console.log("Database status:", payment?.status);

      if (payment?.status === "success") status = "success";
      else await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  } catch (error) {
    console.error("Database check error:", error);
  }

  if (status === "success") return go(`/payment/success?txnId=${id}`);

  return go(`/payment/failure?reason=${encodeURIComponent(status || "verification")}&txnId=${id}`);
}

export { handleCallback as GET, handleCallback as POST };