import { verifyPayUPayment } from "@/lib/payu";
import { getDB } from "./db";
import { getMembershipPlan } from "./membershipPlans";

// Map frontend plan IDs to membership collection values
const MEMBERSHIP_PLAN_MAP = {
  "purple-membership": "PURPLE_MEMBERSHIP",
  "charter-membership": "CHARTER_MEMBERSHIP",
  "charter-coach": "CHARTER_COACH",
};

// Create membership only once per successful payment
async function createMembershipFromPayment(db, payment) {
  const memberships = db.collection("memberships");

  // 1. Check whether this payment already created a membership
  const existingMembership = await memberships.findOne({
    paymentTxnId: payment.txnId,
  });

  if (existingMembership) {
    return {
      created: false,
      membership: existingMembership,
    };
  }

  // 2. Validate membership plan
  const membershipPlan = MEMBERSHIP_PLAN_MAP[payment.productId];
  const planDetails = getMembershipPlan(payment.productId);

  if (!membershipPlan || !planDetails) {
    throw new Error("Invalid membership plan");
  }

  if (!payment.memberId) {
    throw new Error("Member ID missing from payment");
  }

  // 3. Determine whether this is the member's first membership
  const previousMembershipCount = await memberships.countDocuments({
    memberId: payment.memberId,
  });

  const isFirstMembership = previousMembershipCount === 0;

  // 4. Calculate membership validity based on plan duration
  const startDate = payment.verifiedAt || new Date();
  const endDate = new Date(startDate);

  endDate.setDate(endDate.getDate() + planDetails.durationDays);

  // 5. Create membership document
  const membershipDocument = {
    memberId: payment.memberId,

    plan: membershipPlan,
    amount: payment.amount,
    status: "ACTIVE",

    isCommunityEventVolAccess:
      planDetails.isCommunityEventVolAccess,

    startDate,
    endDate,

    createdAt: new Date(),
    updatedAt: new Date(),

    isFirstMembership,

    paymentTxnId: payment.txnId,

    firstMembershipBenefits: {
  tshirt: isFirstMembership,
  bodyAssessment: isFirstMembership,
  shaker: isFirstMembership,
  purpleBag: isFirstMembership,
  purplePledge: isFirstMembership,
},

purpleKit: {
  included: false,
  tshirt: false,
  shaker: false,
  purpleBag: false,
  purplePledge: false,
},

    bodyAssessment: {
      included: false,
      completed: false,
      completedAt: null,
    },
  };

  // 6. Insert membership
  try {
    const insertResult = await memberships.insertOne(
      membershipDocument
    );

    return {
      created: true,
      membership: {
        ...membershipDocument,
        _id: insertResult.insertedId,
      },
    };
  } catch (error) {
    // Another callback/webhook may have inserted it simultaneously
    if (error.code === 11000) {
      const existing = await memberships.findOne({
        paymentTxnId: payment.txnId,
      });

      if (existing) {
        return {
          created: false,
          membership: existing,
        };
      }
    }

    throw error;
  }
}

export async function verifyAndUpdatePayment(txnId) {
  const db = await getDB();
  const payments = db.collection("payments");

  // 1. Find original payment
  const payment = await payments.findOne({ txnId });

  if (!payment) {
    throw new Error("Payment transaction not found");
  }

  // 2. If already successful, ensure membership exists
  if (payment.status === "success") {
    const membershipResult = await createMembershipFromPayment(
      db,
      payment
    );

    return {
      success: true,
      status: "success",
      alreadyVerified: true,
      membershipCreated: membershipResult.created,
      membershipId: membershipResult.membership._id,
    };
  }

  // 3. Verify transaction directly with PayU
  const response = await verifyPayUPayment(txnId);

  if (Number(response?.status) !== 1) {
    return {
      success: false,
      status: "pending",
      membershipCreated: false,
    };
  }

  // 4. Extract transaction details
  const result = Array.isArray(response.result)
    ? response.result.find((item) => item.txnId === txnId)
    : response.result;

  if (!result) {
    throw new Error("Payment details not found in PayU response");
  }

  // 5. Verify transaction ID
  if (result.txnId !== txnId) {
    throw new Error("PayU transaction ID mismatch");
  }

  // 6. Verify payment amount
  const paidAmount = Number(
    result.amount ?? result.originalAmount
  );

  const expectedAmount = Number(payment.amount);

  const amountMatches =
    Number.isFinite(paidAmount) &&
    Number.isFinite(expectedAmount) &&
    Math.abs(paidAmount - expectedAmount) < 0.001;

  if (!amountMatches) {
    throw new Error("Payment amount mismatch");
  }

  // 7. Verify currency
  const paidCurrency =
    result.originalCurrency || result.currency || "INR";

  const expectedCurrency = payment.currency || "INR";

  if (paidCurrency !== expectedCurrency) {
    throw new Error("Payment currency mismatch");
  }

  // 8. Determine actual gateway status
  const gatewayStatus = String(
    result.status || result.unmappedStatus || ""
  ).toLowerCase();

  const isPaid = gatewayStatus === "success";

  const isFailed = [
    "failure",
    "failed",
    "usercancelled",
    "cancelled",
  ].includes(gatewayStatus);

  let status = "pending";

  if (isPaid) {
    status = "success";
  } else if (isFailed) {
    status = "failed";
  }

  // 9. Update payment without downgrading success
  const verifiedAt = isPaid ? new Date() : null;

  await payments.updateOne(
    {
      txnId,
      status: { $ne: "success" },
    },
    {
      $set: {
        status,
        payuPaymentId: result.mihpayId || null,
        paymentMode: result.mode || null,
        bankReferenceNumber:
          result.bankReferenceNumber || null,
        verificationResponse: response,
        ...(isPaid && { verifiedAt }),
        updatedAt: new Date(),
      },
    }
  );

  // 10. Read final payment status
  const updatedPayment = await payments.findOne({ txnId });

  // 11. Create membership only if payment is confirmed successful
  if (updatedPayment?.status === "success") {
    const membershipResult = await createMembershipFromPayment(
      db,
      updatedPayment
    );

    return {
      success: true,
      status: "success",
      alreadyVerified: false,
      membershipCreated: membershipResult.created,
      membershipId: membershipResult.membership._id,
    };
  }

  return {
    success: false,
    status: updatedPayment?.status || status,
    membershipCreated: false,
  };
}