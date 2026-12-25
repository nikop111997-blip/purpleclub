import { NextResponse } from "next/server";

import { getDB } from "@/lib/db";

/* =========================================================
   CHECK IF A MOBILE NUMBER IS ALREADY REGISTERED
   Public route: used before signup, so no session is needed
========================================================= */

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const mobile = typeof body?.mobile === "string" ? body.mobile.trim() : "";

    if (!/^\d{10}$/.test(mobile)) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid 10 digit mobile number.",
        },
        { status: 400 }
      );
    }

    // Older records may hold the number in another field or format
    const formats = [mobile, `91${mobile}`, `+91${mobile}`, Number(mobile)];

    const db = await getDB();

    const member = await db.collection("members").findOne(
      {
        $or: [
          { mobile: { $in: formats } },
          { phone: { $in: formats } },
        ],
      },
      { projection: { _id: 1 } }
    );

    return NextResponse.json({
      success: true,
      registered: Boolean(member),
    });
  } catch (error) {
    console.error("CHECK MOBILE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to check your number.",
      },
      { status: 500 }
    );
  }
}