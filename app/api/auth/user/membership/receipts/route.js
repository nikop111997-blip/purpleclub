
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_ITEMS = new Set([
  "tshirt",
  "shaker",
  "bodyAssessment",
  "purpleBag",
  "purplePledge",
]);

function asObjectId(value) {
  const stringValue = String(value ?? "");

  return ObjectId.isValid(stringValue)
    ? new ObjectId(stringValue)
    : null;
}

async function findMember(db, user) {
  const ids = [
    user?.memberId,
    user?.id,
    user?._id,
  ].filter(Boolean);

  for (const value of ids) {
    const stringValue = String(value);
    const objectId = asObjectId(stringValue);

    const clauses = [{ _id: stringValue }];

    if (objectId) {
      clauses.push({ _id: objectId });
    }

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

function membershipIdConditions(membershipId) {
  const stringId = String(membershipId);
  const objectId = asObjectId(stringId);

  const conditions = [{ membershipId: stringId }];

  if (objectId) {
    conditions.push({ membershipId: objectId });
  }

  return conditions;
}

function getEligibleBenefits(membership) {
  const kit = membership?.purpleKit || {};
  const assessment = membership?.bodyAssessment || {};
  const firstBenefits =
    membership?.firstMembershipBenefits || {};

  return {
    tshirt:
      (kit.included === true &&
        kit.tshirtIncluded !== false) ||
      firstBenefits.tshirt === true,

    shaker:
      (kit.included === true &&
        kit.shakerIncluded !== false) ||
      firstBenefits.shaker === true,

    purpleBag:
      (kit.included === true &&
        kit.purpleBagIncluded !== false) ||
      firstBenefits.purpleBag === true,

    purplePledge:
      (kit.included === true &&
        kit.purplePledgeIncluded !== false) ||
      firstBenefits.purplePledge === true,

    bodyAssessment:
      assessment.included === true ||
      firstBenefits.bodyAssessment === true,
  };
}

export async function POST(request) {
  try {
    // 1. Authenticate member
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

    const membershipObjectId = asObjectId(
      body?.membershipId
    );

    const items = body?.items;

    // 2. Validate request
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

    const members = db.collection("members");
    const memberships = db.collection("memberships");
    const benefitConfirmations = db.collection(
      "benefit_confirmations"
    );

    // 3. Find logged-in member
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

    // 4. Verify membership belongs to logged-in member
    const membership = await memberships.findOne({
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

    // 5. Verify benefit eligibility
    const eligible = getEligibleBenefits(membership);

    const ineligible = items.find(
      (item) => eligible[item] !== true
    );

    if (ineligible) {
      return NextResponse.json(
        {
          success: false,
          message:
            `${ineligible} is not included in this membership.`,
          eligibleBenefits: eligible,
        },
        { status: 400 }
      );
    }

    // 6. Lifetime duplicate check.
    // members.benefitReceipts is the permanent source of truth.
    // A benefit received at any previous event or membership
    // cannot be confirmed again.

    const memberReceipt = member.benefitReceipts || {};

    const alreadyReceived = items.filter(
      (item) => memberReceipt[item]?.received === true
    );

    if (alreadyReceived.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "You have already confirmed receipt of this benefit previously. Each benefit can only be received once.",
          alreadyReceived,
        },
        { status: 409 }
      );
    }

    // 7. Check that Operations distributed every requested item
    // for this specific member and membership.

    const existingConfirmations =
      await benefitConfirmations
        .find({
          $and: [
            {
              $or: memberIdConditions(member._id),
            },
            {
              $or: membershipIdConditions(
                membership._id
              ),
            },
          ],
          item: { $in: items },
          status: "PENDING_CONFIRMATION",
        })
        .toArray();

    const confirmationMap = new Map(
      existingConfirmations.map((record) => [
        record.item,
        record,
      ])
    );

    const missingItems = items.filter(
      (item) => !confirmationMap.has(item)
    );

    if (missingItems.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Operations has not marked these benefits as given. You can confirm receipt only after distribution.",
          missingItems,
        },
        { status: 409 }
      );
    }

    const now = new Date();

    const saved = [];
    const confirmationRecordsUpdated = [];

    // 8. Process each benefit
    for (const item of items) {
      const confirmation = confirmationMap.get(item);

      if (!confirmation) {
        continue;
      }

      // Atomically claim the pending confirmation record.
      // This prevents simultaneous requests from confirming
      // the same distribution twice.
      const confirmationResult =
        await benefitConfirmations.updateOne(
          {
            _id: confirmation._id,
            status: "PENDING_CONFIRMATION",
            $and: [
              {
                $or: memberIdConditions(member._id),
              },
              {
                $or: membershipIdConditions(
                  membership._id
                ),
              },
            ],
            item,
          },
          {
            $set: {
              status: "CONFIRMED",
              confirmedAt: now,
              confirmedBy: member._id,
              updatedAt: now,
            },
          }
        );

      if (confirmationResult.modifiedCount !== 1) {
        return NextResponse.json(
          {
            success: false,
            message:
              `${item} could not be confirmed. It may already have been processed. Please refresh and try again.`,
          },
          { status: 409 }
        );
      }

      // 9. Save lifetime member-level receipt.
      // Conditional update prevents duplicate confirmation.
      const memberResult = await members.updateOne(
        {
          _id: member._id,
          [`benefitReceipts.${item}.received`]: {
            $ne: true,
          },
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
            message:
              `${item} has already been confirmed or could not be saved. Please refresh your account.`,
          },
          { status: 409 }
        );
      }

      // 10. Save membership-level receipt.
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

      confirmationRecordsUpdated.push({
        item,
        status: "CONFIRMED",
      });
    }

    // 11. Fetch latest saved records
    const updatedMember = await members.findOne({
      _id: member._id,
    });

    const updatedMembership = await memberships.findOne({
      _id: membership._id,
    });

    // 12. Success response
    return NextResponse.json({
      success: true,

      message:
        "Benefit receipt confirmations saved successfully.",

      benefitReceipts:
        updatedMember?.benefitReceipts || {},

      receiptConfirmations:
        updatedMembership?.receiptConfirmations || {},

      eligibleBenefits: eligible,

      saved,

      confirmationRecordsUpdated,
    });
  } catch (error) {
    console.error(
      "MEMBERSHIP RECEIPT CONFIRMATION ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to save benefit confirmations.",
      },
      { status: 500 }
    );
  }
}
