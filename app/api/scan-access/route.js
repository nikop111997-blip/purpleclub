
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();
    const memberId = session?.user?.memberId;

    if (!memberId || !ObjectId.isValid(memberId)) {
      return NextResponse.json({ canScan: false });
    }

    const db = await getDB();
    const memberObjectId = new ObjectId(memberId);

    // Find clubs where user is assigned as a coach
    const clubs = await db.collection("clubs").find({
      coachIds: {
        $in: [memberId, memberObjectId],
      },
    }).toArray();

    if (!clubs.length) {
      return NextResponse.json({ canScan: false });
    }

    const clubIds = clubs.map(club => club._id);

    // Check active Charter Coach membership
    const membership = await db.collection("memberships").findOne({
      memberId: memberObjectId,
      clubId: { $in: clubIds },
      plan: "CHARTER_COACH",
      status: "ACTIVE",
    });

    return NextResponse.json({
      canScan: !!membership,
    });

  } catch (error) {
    console.error("Scan access error:", error);

    return NextResponse.json(
      { canScan: false },
      { status: 500 }
    );
  }
}
