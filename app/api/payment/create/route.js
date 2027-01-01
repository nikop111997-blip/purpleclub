
import { NextResponse } from "next/server";
import { initiatePayUPayment } from "@/lib/payu";
import { randomUUID } from "crypto";
import { getDB } from "@/lib/db";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getMembershipPlan } from "@/lib/membershipPlans";

export async function POST(request) {
  let txnId;
  let payments;

  try {
    // 1. Authenticate user using NextAuth v5
    const session = await auth();
    console.log(session)

    if (
      !session?.user?.memberId
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login to purchase membership",
        },
        { status: 401 }
      );
    }

    // 2. Get member ID from authenticated session
    let memberId;

    try {
      memberId = new ObjectId(session.user.memberId);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid member account",
        },
        { status: 400 }
      );
    }

    // 3. Connect to MongoDB
    const db = await getDB();

    // 4. Verify member exists
    const member = await db.collection("members").findOne({
      _id: memberId,
      isActive: true,
    });

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message: "Member account not found",
        },
        { status: 404 }
      );
    }

    // 5. Read request details
    const {
      productId,
      firstName,
      phone,
    } = await request.json();

    // 6. Validate required information
    if (!productId || !firstName || !phone) {
      return NextResponse.json(
        {
          success: false,
          message: "Required fields missing",
        },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, "");

    if (
   
      !/^[6-9]\d{9}$/.test(cleanPhone)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or phone",
        },
        { status: 400 }
      );
    }

    // 7. Get trusted membership plan
    const product = getMembershipPlan(productId);

    if (!product || !product.active) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or unavailable membership plan",
        },
        { status: 400 }
      );
    }

    // 8. Get payments collection
    payments = db.collection("payments");

    // 9. Get idempotency key
    const requestId = request.headers.get("x-idempotency-key");

    if (!requestId || requestId.length > 100) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid idempotency key is required",
        },
        { status: 400 }
      );
    }

    // 10. Check existing payment request
    const existingPayment = await payments.findOne({
      requestId,
    });

    if (existingPayment) {
      const sameRequest =
        existingPayment.productId === productId &&
        existingPayment.memberId?.toString() === memberId.toString()

      if (!sameRequest) {
        return NextResponse.json(
          {
            success: false,
            message: "Idempotency key already used for another request",
          },
          { status: 409 }
        );
      }

      if (existingPayment.checkoutUrl) {
        return NextResponse.json({
          success: true,
          txnId: existingPayment.txnId,
          checkoutUrl: existingPayment.checkoutUrl,
          status: existingPayment.status,
          existing: true,
        });
      }

      return NextResponse.json(
        {
          success: false,
          message: "Payment request is already being processed",
        },
        { status: 409 }
      );
    }

    // 11. Create unique transaction ID
    txnId = `TXN_${randomUUID().replaceAll("-", "")}`;

    // 12. Save initial payment
    await payments.insertOne({
      txnId,
      requestId,

      memberId,

      productId: product.id,
      productName: product.name,

      amount: product.amount,
      currency: product.currency,

      customer: {
        firstName: firstName.trim(),
        phone: cleanPhone,
      },

      gateway: "payu",
      status: "initiated",

      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // 13. Prepare PayU payload
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!baseUrl) {
      throw new Error("NEXT_PUBLIC_APP_URL is missing");
    }

    const payload = {
      accountId: process.env.PAYU_MERCHANT_KEY,
      txnId,
      currency: product.currency,

      order: {
        productInfo: product.name,
        paymentChargeSpecification: {
          price: product.amount,
        },
      },

      billingDetails: {
        firstName: firstName.trim(),
        phone: cleanPhone,
        address1: "India",
      },

            callBackActions: {
        successAction: `${baseUrl}/api/payment/callback?txnId=${txnId}`,
        failureAction: `${baseUrl}/api/payment/callback?txnId=${txnId}`,
        cancelAction: `${baseUrl}/api/payment/callback?txnId=${txnId}`,
      },

      additionalInfo: {
        txnFlow: "nonseamless",
      },
    };

    // 14. Initiate PayU payment
    const payuResponse = await initiatePayUPayment(payload);

    console.log("PayU Response:", payuResponse);

    const checkoutUrl = payuResponse?.result?.checkoutUrl;

    if (
      payuResponse?.status !== "PENDING" ||
      !checkoutUrl ||
      !checkoutUrl.startsWith("https://")
    ) {
      await payments.updateOne(
        { txnId },
        {
          $set: {
            status: "initiation_failed",
            gatewayResponse: payuResponse,
            updatedAt: new Date(),
          },
        }
      );

      throw new Error(
        payuResponse?.message || "PayU checkout creation failed"
      );
    }

    // 15. Save checkout details
    await payments.updateOne(
      { txnId },
      {
        $set: {
          status: "pending",
          checkoutUrl,
          gatewayResponse: payuResponse,
          updatedAt: new Date(),
        },
      }
    );

    // 16. Return checkout URL
    return NextResponse.json({
      success: true,
      txnId,
      checkoutUrl,
      status: "pending",
    });

  } catch (error) {
    console.error("Membership payment creation error:", error);

    // Mark transaction if it was created but checkout failed
    if (txnId && payments) {
      await payments.updateOne(
        {
          txnId,
          status: "initiated",
        },
        {
          $set: {
            status: "initiation_failed",
            errorMessage: error.message,
            updatedAt: new Date(),
          },
        }
      ).catch((dbError) => {
        console.error("Payment status update error:", dbError);
      });
    }

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Payment creation failed",
      },
      { status: 500 }
    );
  }
}
