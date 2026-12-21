import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/db";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const session = await auth();
console.log(session)
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const client = await clientPromise;
    const db = client.db("purple");

    const member = await db.collection("members").findOne({
      _id: new ObjectId(session.user.id),
      isActive: true,
    });

    if (!member) {
      return NextResponse.json(
        { success: false, message: "Member not found or inactive" },
        { status: 404 }
      );
    }

    if (!member.referralCode) {
      return NextResponse.json(
        { success: false, message: "Referral code not available" },
        { status: 400 }
      );
    }

    const membership = await db.collection("memberships").findOne({
      memberId: member._id,
      plan: "CHARTER_COACH",
      status: "ACTIVE",
      charterCoach: true,
      startDate: { $lte: new Date() },
      endDate: { $gte: new Date() },
    });

    if (!membership) {
      return NextResponse.json(
        {
          success: false,
          message: "Only active Charter Coaches can invite new members.",
        },
        { status: 403 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL;

    const referralLink = `${baseUrl}/signup?ref=${encodeURIComponent(
      member.referralCode
    )}`;

    return NextResponse.json({
      success: true,
      referralLink,
      referralCode: member.referralCode,
      memberName: member.name,
    });
  } catch (error) {
    console.error("Referral link error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong" },
      { status: 500 }
    );
  }
}