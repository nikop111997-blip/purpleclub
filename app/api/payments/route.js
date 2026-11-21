import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";

function validDate(value, endOfDay = false) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  if (endOfDay) date.setHours(23, 59, 59, 999);
  else date.setHours(0, 0, 0, 0);
  return date;
}

function serializePayment(payment) {
  return {
    id: payment._id?.toString(),
    txnId: payment.txnId || "",
    requestId: payment.requestId || "",
    memberId: payment.memberId?.toString?.() || String(payment.memberId || ""),
    productId: payment.productId || "",
    productName: payment.productName || "Membership",
    amount: Number(payment.amount || 0),
    currency: payment.currency || "INR",
    customer: {
      firstName: payment.customer?.firstName || "",
      lastName: payment.customer?.lastName || "",
      email: payment.customer?.email || "",
      phone: payment.customer?.phone || "",
    },
    gateway: payment.gateway || "",
    status: String(payment.status || "unknown").toLowerCase(),
    createdAt: payment.createdAt || null,
    updatedAt: payment.updatedAt || null,
    checkoutUrl: payment.checkoutUrl || "",
    gatewayResponse: payment.gatewayResponse || null,
  };
}

export async function GET(request) {
  try {
    const session = await auth();
    const memberId = session?.user?.memberId;

    if (!session?.user || !memberId) {
      return NextResponse.json(
        { success: false, message: "Please sign in to view your payments." },
        { status: 401 }
      );
    }

    if (!ObjectId.isValid(String(memberId))) {
      return NextResponse.json(
        { success: false, message: "Your member account could not be verified." },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(5, Number.parseInt(searchParams.get("limit") || "10", 10) || 10));
    const status = (searchParams.get("status") || "all").trim().toLowerCase();
    const productId = (searchParams.get("productId") || "all").trim();
    const query = (searchParams.get("q") || "").trim();
    const from = validDate(searchParams.get("from"));
    const to = validDate(searchParams.get("to"), true);

    // memberId is always taken from the authenticated session.
    const memberObjectId = new ObjectId(String(memberId));
    const memberFilter = {
      memberId: { $in: [memberObjectId, String(memberId)] },
    };

    const filter = { ...memberFilter };
    if (status !== "all") filter.status = status;
    if (productId && productId !== "all") filter.productId = productId;

    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = from;
      if (to) filter.createdAt.$lte = to;
    }

    if (query) {
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { txnId: regex },
        { requestId: regex },
        { productName: regex },
        { productId: regex },
      ];
    }

    const db = await getDB();
    const paymentsCollection = db.collection("payments");

    const [total, documents, statusCounts, productOptions] = await Promise.all([
      paymentsCollection.countDocuments(filter),
      paymentsCollection
        .find(filter, {
          projection: {
            txnId: 1,
            requestId: 1,
            memberId: 1,
            productId: 1,
            productName: 1,
            amount: 1,
            currency: 1,
            customer: 1,
            gateway: 1,
            status: 1,
            createdAt: 1,
            updatedAt: 1,
            checkoutUrl: 1,
            gatewayResponse: 1,
          },
        })
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      paymentsCollection
        .aggregate([
          { $match: memberFilter },
          {
            $group: {
              _id: { $toLower: { $ifNull: ["$status", "unknown"] } },
              count: { $sum: 1 },
              amount: { $sum: { $ifNull: ["$amount", 0] } },
            },
          },
        ])
        .toArray(),
      paymentsCollection
        .aggregate([
          { $match: memberFilter },
          {
            $group: {
              _id: "$productId",
              name: { $first: "$productName" },
            },
          },
          { $sort: { name: 1 } },
        ])
        .toArray(),
    ]);

    const summary = {
      total: 0,
      successful: 0,
      pending: 0,
      failed: 0,
      successfulAmount: 0,
    };

    for (const item of statusCounts) {
      summary.total += item.count;
      if (["success", "successful", "completed", "paid"].includes(item._id)) {
        summary.successful += item.count;
        summary.successfulAmount += item.amount || 0;
      } else if (["pending", "initiated", "processing"].includes(item._id)) {
        summary.pending += item.count;
      } else if (["failed", "failure", "cancelled", "canceled"].includes(item._id)) {
        summary.failed += item.count;
      }
    }

    return NextResponse.json({
      success: true,
      payments: documents.map(serializePayment),
      summary,
      filters: {
        products: productOptions
          .filter((item) => item._id)
          .map((item) => ({ id: item._id, name: item.name || item._id })),
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("GET MEMBER PAYMENTS ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load your payments right now." },
      { status: 500 }
    );
  }
}
