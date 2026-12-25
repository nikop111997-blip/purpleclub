
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/db";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    // 1. Authenticate user
    const session = await auth();

    if (!session?.user?.id || !ObjectId.isValid(session.user.id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    // 2. Connect database
    const client = await clientPromise;
    const db = client.db("purple");

    // 3. Find active member
    const member = await db.collection("members").findOne({
      _id: new ObjectId(session.user.id),
      isActive: true,
    });

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message: "Member not found or inactive",
        },
        { status: 404 }
      );
    }

    // 4. Check referral code
    if (!member.referralCode) {
      return NextResponse.json(
        {
          success: false,
          message: "Referral code not available",
        },
        { status: 400 }
      );
    }

    // 5. Check active Charter Coach membership
    const now = new Date();

    const membership = await db.collection("memberships").findOne({
      memberId: member._id,
      plan: "CHARTER_COACH",
      status: "ACTIVE",
      startDate: { $lte: now },
      endDate: { $gte: now },
    });

    if (!membership) {
      return NextResponse.json(
        {
          success: false,
          message: "Only members with an active Charter Coach membership can invite new members.",
        },
        { status: 403 }
      );
    }

    // 6. Generate referral link
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!baseUrl) {
      throw new Error("NEXT_PUBLIC_APP_URL is missing");
    }

    const referralLink =
      `${baseUrl}/signup?ref=${encodeURIComponent(member.referralCode)}`;

    // 7. Success response
    return NextResponse.json({
      success: true,
      message: "Charter Coach membership verified successfully.",
      referralLink,
      referralCode: member.referralCode,
      memberName: member.name,
      membership: {
        id: membership._id,
        plan: membership.plan,
        status: membership.status,
        startDate: membership.startDate,
        endDate: membership.endDate,
      },
    });

  } catch (error) {
    console.error("Referral link API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong",
      },
      { status: 500 }
    );
  }
}
