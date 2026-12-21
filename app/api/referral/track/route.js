import clientPromise from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("ref");

    if (!code) {
      return NextResponse.json({
        success: false,
        message: "Referral code missing",
      });
    }

    const client = await clientPromise;
    const db = client.db('purple');

    const member = await db.collection("members").findOne({
      referralCode: code.trim(),
      isActive: true,
    });

    if (!member) {
      return NextResponse.json(
        { success: false, message: "Invalid referral code" },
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
        { success: false, message: "Invalid referral" },
        { status: 400 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: "Referral tracked",
    });

    response.cookies.set("member_referral", code.trim(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, message: "Unable to track referral" },
      { status: 500 }
    );
  }
}