
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/db";
import { ObjectId } from "mongodb";

const ALLOWED_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

function json(success, message, status = 200, extra = {}) {
  return NextResponse.json(
    { success, message, ...extra },
    { status }
  );
}

async function getMemberAndDB() {
  const session = await auth();

  if (!session?.user?.id || !ObjectId.isValid(session.user.id)) {
    return { error: json(false, "Unauthorized", 401) };
  }

  const client = await clientPromise;
  const db = client.db("purple");

  const member = await db.collection("members").findOne({
    _id: new ObjectId(session.user.id),
    isActive: true,
  });

  if (!member) {
    return { error: json(false, "Member not found or inactive", 404) };
  }

  return { db, member };
}

async function hasActiveMembership(db, memberId) {
  const now = new Date();

  return db.collection("memberships").findOne({
    memberId,
    status: "ACTIVE",
    startDate: { $lte: now },
    endDate: { $gte: now },
  });
}

// GET: Check membership and T-shirt size
export async function GET() {
  try {
    const { db, member, error } = await getMemberAndDB();

    if (error) return error;

    const membership = await hasActiveMembership(db, member._id);

    if (!membership) {
      return json(
        true,
        "No active membership found.",
        200,
        {
          eligible: false,
          showPrompt: false,
          tshirtSize: member.profile?.tshirtSize || null,
        }
      );
    }

    const tshirtSize = member.profile?.tshirtSize || null;

    return json(
      true,
      tshirtSize
        ? "T-shirt size already saved."
        : "Please select your T-shirt size.",
      200,
      {
        eligible: true,
        showPrompt: !tshirtSize,
        tshirtSize,
        memberName: member.name || "",
      }
    );
  } catch (error) {
    console.error("T-shirt size GET error:", error);
    return json(false, "Something went wrong.", 500);
  }
}

// PATCH: Save T-shirt size
export async function PATCH(request) {
  try {
    const { db, member, error } = await getMemberAndDB();

    if (error) return error;

    const body = await request.json();
    const size = String(body?.size || "").trim().toUpperCase();

    if (!ALLOWED_SIZES.includes(size)) {
      return json(false, "Please select a valid T-shirt size.", 400);
    }

    const membership = await hasActiveMembership(db, member._id);

    if (!membership) {
      return json(
        false,
        "An active membership is required to update T-shirt size.",
        403
      );
    }

    await db.collection("members").updateOne(
      {
        _id: member._id,
        isActive: true,
      },
      {
        $set: {
          "profile.tshirtSize": size,
          updatedAt: new Date(),
        },
      }
    );

    return json(true, "T-shirt size saved successfully.", 200, {
      tshirtSize: size,
    });
  } catch (error) {
    console.error("T-shirt size PATCH error:", error);
    return json(false, "Unable to save T-shirt size.", 500);
  }
}
