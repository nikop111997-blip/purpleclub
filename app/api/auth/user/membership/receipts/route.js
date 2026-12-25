
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_ITEMS = new Set(["tshirt", "shaker", "bodyAssessment"]);

function asObjectId(value) {
  const stringValue = String(value ?? "");
  return ObjectId.isValid(stringValue) ? new ObjectId(stringValue) : null;
}

async function findMember(db, user) {
  const ids = [user?.memberId, user?.id, user?._id].filter(Boolean);

  for (const value of ids) {
    const stringValue = String(value);
    const objectId = asObjectId(stringValue);

    const clauses = [{ _id: stringValue }];
    if (objectId) clauses.push({ _id: objectId });

    const member = await db.collection("members").findOne({
      $or: clauses,
    });

    if (member) return member;
  }

  if (user?.email) {
    const escapedEmail = String(user.email).replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    return db.collection("members").findOne({
      email: {
        $regex: `^${escapedEmail}$`,
        $options: "i",
      },
    });
  }

  return null;
}

function memberIdConditions(memberId) {
  const stringId = String(memberId);
  const objectId = asObjectId(stringId);

  const conditions = [{ memberId: stringId }];

  if (objectId) {
    conditions.push({ memberId: objectId });
  }

  return conditions;
}

function getEligibleBenefits(membership) {
  const kit = membership?.purpleKit || {};
  const assessment = membership?.bodyAssessment || {};
  const firstBenefits = membership?.firstMembershipBenefits || {};

  return {
    tshirt:
      (kit.included === true && kit.tshirtIncluded !== false) ||
      firstBenefits.tshirt === true,

    shaker:
      (kit.included === true && kit.shakerIncluded !== false) ||
      firstBenefits.shaker === true,

    bodyAssessment:
      assessment.included === true ||
      firstBenefits.bodyAssessment === true,
  };
}

export async function POST(request) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Please sign in.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    const membershipObjectId = asObjectId(body?.membershipId);
    const items = body?.items;

    if (
      !membershipObjectId ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.some(
        (item) =>
          typeof item !== "string" ||
          !ALLOWED_ITEMS.has(item)
      ) ||
      new Set(items).size !== items.length
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid benefit confirmation request.",
        },
        { status: 400 }
      );
    }

    const db = await getDB();

    const member = await findMember(db, session.user);

    if (!member?._id) {
      return NextResponse.json(
        {
          success: false,
          message: "Member profile not found.",
        },
        { status: 404 }
      );
    }

    const membership = await db.collection("memberships").findOne({
      _id: membershipObjectId,
      $or: memberIdConditions(member._id),
    });

    if (!membership) {
      return NextResponse.json(
        {
          success: false,
          message: "Membership not found for this account.",
        },
        { status: 404 }
      );
    }

    // Check both regular membership benefits and first-membership benefits.
    const eligible = getEligibleBenefits(membership);

    const ineligible = items.find(
      (item) => eligible[item] !== true
    );

    if (ineligible) {
      return NextResponse.json(
        {
          success: false,
          message: `${ineligible} is not included in this membership.`,
          eligibleBenefits: eligible,
        },
        { status: 400 }
      );
    }

    const now = new Date();

    const members = db.collection("members");
    const memberships = db.collection("memberships");

    const saved = [];

    // Save permanent member-level receipt confirmations.
    for (const item of items) {
      const memberResult = await members.updateOne(
        {
          _id: member._id,
          [`benefitReceipts.${item}.received`]: { $ne: true },
        },
        {
          $set: {
            [`benefitReceipts.${item}`]: {
              received: true,
              confirmedAt: now,
              confirmedMembershipId: membership._id,
            },
            updatedAt: now,
          },
        }
      );

      if (memberResult.modifiedCount !== 1) {
        return NextResponse.json(
          {
            success: false,
            message: `${item} has already been confirmed and cannot be changed. Refresh your membership to see the saved status.`,
          },
          { status: 409 }
        );
      }

      await memberships.updateOne(
        {
          _id: membership._id,
          $or: memberIdConditions(member._id),
        },
        {
          $set: {
            [`receiptConfirmations.${item}`]: {
              received: true,
              confirmedAt: now,
              confirmedBy: member._id,
            },
            updatedAt: now,
          },
        }
      );

      saved.push(item);
    }

    const updatedMember = await members.findOne({
      _id: member._id,
    });

    const updatedMembership = await memberships.findOne({
      _id: membership._id,
    });

    return NextResponse.json({
      success: true,
      message: "Benefit receipt confirmations saved permanently.",

      benefitReceipts: updatedMember?.benefitReceipts || {},

      receiptConfirmations:
        updatedMembership?.receiptConfirmations || {},

      eligibleBenefits: eligible,

      saved,
    });
  } catch (error) {
    console.error(
      "MEMBERSHIP RECEIPT CONFIRMATION ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to save benefit confirmations.",
      },
      { status: 500 }
    );
  }
}
