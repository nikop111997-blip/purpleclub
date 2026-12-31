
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

function response(message, status = 400, extra = {}) {
  return NextResponse.json(
    { success: false, message, ...extra },
    { status }
  );
}

function asObjectId(value) {
  const id = String(value ?? "");
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

function idString(value) {
  return value ? String(value) : "";
}

function memberIdConditions(memberId) {
  const id = String(memberId);
  const conditions = [{ memberId: id }];

  const objectId = asObjectId(id);
  if (objectId) conditions.push({ memberId: objectId });

  return conditions;
}

function membershipIdConditions(membershipId) {
  const id = String(membershipId);
  const conditions = [{ membershipId: id }];

  const objectId = asObjectId(id);
  if (objectId) conditions.push({ membershipId: objectId });

  return conditions;
}

function planName(membership) {
  return String(
    membership?.plan ||
    membership?.planName ||
    membership?.type ||
    ""
  ).toUpperCase();
}

function isUnexpired(membership, now) {
  if (!membership?.endDate) return true;

  const end = new Date(membership.endDate);

  return (
    !Number.isNaN(end.getTime()) &&
    end > now
  );
}

function getEligibleBenefits(membership) {
  const kit = membership?.purpleKit || {};
  const assessment = membership?.bodyAssessment || {};
  const first = membership?.firstMembershipBenefits || {};

  return {
    tshirt:
      (kit.included === true && kit.tshirtIncluded !== false) ||
      first.tshirt === true,

    shaker:
      (kit.included === true && kit.shakerIncluded !== false) ||
      first.shaker === true,

    bodyAssessment:
      assessment.included === true ||
      first.bodyAssessment === true,

    purpleBag:
      (kit.included === true && kit.purpleBagIncluded !== false) ||
      first.purpleBag === true,

    purplePledge:
      (kit.included === true && kit.purplePledgeIncluded !== false) ||
      first.purplePledge === true,
  };
}

/**
 * Same authorization as the existing QR scanner API.
 *
 * 1. Active assigned SUPERCOACH
 * 2. Assigned coach with active, unexpired CHARTER_COACH membership
 */
async function authorizeEventOperator({ db, session, event }) {
  const deny = (message) => ({
    allowed: false,
    message,
  });

  const operatorId = asObjectId(
    session.user.memberId ||
    session.user.id ||
    session.user._id
  );

  if (!operatorId) {
    return deny("Your scanner account could not be verified.");
  }

  const operator = await db.collection("members").findOne({
    _id: operatorId,
    isActive: true,
  });

  if (!operator) {
    return deny("Your active member account could not be found.");
  }

  const clubId = asObjectId(event.clubId);

  if (!clubId) {
    return deny("This event is not assigned to a valid club.");
  }

  const club = await db.collection("clubs").findOne({
    _id: clubId,
  });

  if (!club) {
    return deny("The club assigned to this event could not be found.");
  }

  const matches = (value) => {
    if (!value) return false;

    if (Array.isArray(value)) {
      return value.some(matches);
    }

    if (typeof value === "object" && value._id) {
      return matches(value._id);
    }

    return idString(value) === operatorId.toString();
  };

  const roles = [
    operator.role,
    operator.profile,
    ...(Array.isArray(operator.roles) ? operator.roles : []),
  ]
    .filter(Boolean)
    .map((role) => String(role).toUpperCase());

  const allowed = {
    allowed: true,
    operatorId,
    clubId: club._id,
  };

  // SuperCoach must be assigned to the event's club.
  if (roles.includes("SUPERCOACH")) {
    const assigned = [
      "superCoachId",
      "superCoachMemberId",
      "superCoachIds",
    ].some((field) => matches(club[field]));

    return assigned
      ? allowed
      : deny(
          "Not authorised. You are not the SuperCoach assigned to this event's club."
        );
  }

  // Coach must be assigned to the event's club.
  if (!matches(club.coachIds)) {
    return deny(
      "Not authorised. You are not assigned as a coach to this event's club."
    );
  }

  const memberships = await db.collection("memberships").find({
    memberId: {
      $in: [operatorId, operatorId.toString()],
    },
    clubId: {
      $in: [club._id, club._id.toString()],
    },
    status: "ACTIVE",
  }).toArray();

  const now = new Date();

  const validMembership = memberships.some(
    (membership) =>
      planName(membership) === "CHARTER_COACH" &&
      isUnexpired(membership, now)
  );

  return validMembership
    ? allowed
    : deny(
        "An active CHARTER_COACH membership for this club is required."
      );
}

/**
 * Find the membership associated with attendance first.
 * Fallback: earliest membership for this member that has benefit data.
 */
async function findAttendeeMembership(db, attendance, memberId) {
  if (!memberId) return null;

  if (attendance.membershipId) {
    const membershipId = asObjectId(attendance.membershipId);

    if (membershipId) {
      const membership = await db.collection("memberships").findOne({
        _id: membershipId,
        $or: memberIdConditions(memberId),
      });

      if (membership) return membership;
    }
  }

  const memberships = await db.collection("memberships")
    .find({
      $or: memberIdConditions(memberId),
    })
    .sort({ createdAt: 1, _id: 1 })
    .toArray();

  return memberships.find((membership) => {
    const first = membership.firstMembershipBenefits || {};
    const kit = membership.purpleKit || {};
    const assessment = membership.bodyAssessment || {};

    return (
      Object.values(first).some((value) => value === true) ||
      kit.included === true ||
      assessment.included === true
    );
  }) || null;
}

/**
 * GET
 * /api/operations/events/:eventId/benefits
 *
 * Returns present attendees and their benefit statuses.
 *
 * Lifetime receipt takes priority over event dispatch status.
 */
export async function GET(request, { params }) {
  try {
    const session = await auth();

    if (!session?.user) {
      return response("Unauthorized.", 401);
    }

    const { eventId } = await params;
    const eventObjectId = asObjectId(eventId);

    if (!eventObjectId) {
      return response("Invalid event ID.", 400);
    }

    const db = await getDB();

    const event = await db.collection("events").findOne({
      _id: eventObjectId,
    });

    if (!event) {
      return response("Event not found.", 404);
    }

    const authorization = await authorizeEventOperator({
      db,
      session,
      event,
    });

    if (!authorization.allowed) {
      return response(authorization.message, 403);
    }

    const attendanceRecords = await db.collection("attendance")
      .find({
        eventId: eventObjectId,
        status: "PRESENT",
      })
      .sort({ checkedInAt: 1 })
      .toArray();

    const attendees = [];

    for (const attendance of attendanceRecords) {
      const memberId = asObjectId(
        attendance.memberId || attendance.guestMemberId
      );

      let member = null;
      let membership = null;

      if (memberId) {
        member = await db.collection("members").findOne(
          { _id: memberId },
          {
            projection: {
              name: 1,
              mobile: 1,
              phone: 1,
              email: 1,
              image: 1,
              profile: 1,
              benefitReceipts: 1,
            },
          }
        );

        membership = await findAttendeeMembership(
          db,
          attendance,
          memberId
        );
      }

      const eligibleBenefits = getEligibleBenefits(membership);

      const dispatches = memberId
        ? await db.collection("benefit_confirmations")
            .find({
              eventId: eventObjectId,
              $or: memberIdConditions(memberId),
            })
            .toArray()
        : [];

      const dispatchMap = new Map(
        dispatches.map((record) => [
          record.item,
          record,
        ])
      );

      // Permanent receipt history across all events.
      const lifetimeReceipts = member?.benefitReceipts || {};

      const benefits = {};

      for (const item of ALLOWED_ITEMS) {
        const dispatch = dispatchMap.get(item);
        const lifetimeReceipt = lifetimeReceipts[item];

        // A previously received benefit remains confirmed
        // regardless of which event it was received at.
        const previouslyReceived =
          lifetimeReceipt?.received === true;

        benefits[item] = {
          eligible: eligibleBenefits[item] === true,

          status: previouslyReceived
            ? "CONFIRMED"
            : dispatch?.status || "NOT_GIVEN",

          confirmationId: dispatch?._id || null,

          givenAt: dispatch?.givenAt || null,

          confirmedAt:
            lifetimeReceipt?.confirmedAt ||
            dispatch?.confirmedAt ||
            null,

          previouslyReceived,
        };
      }

      attendees.push({
        attendanceId: attendance._id,

        memberId: member?._id || memberId,
        membershipId: membership?._id || null,

        name:
          member?.name ||
          attendance.guest?.name ||
          "Guest",

        mobile:
          member?.mobile ||
          member?.phone ||
          attendance.guest?.mobile ||
          "",

        email: member?.email || "",

        image:
          member?.image ||
          member?.profile?.photo ||
          null,

        type: attendance.type || "MEMBER",
        attendanceStatus: attendance.status,
        checkedInAt: attendance.checkedInAt || null,

        membershipPlan: membership
          ? planName(membership)
          : null,

        eligibleBenefits,
        benefits,
      });
    }

    return NextResponse.json({
      success: true,

      event: {
        id: event._id,
        name: event.name || event.title || "",
        date: event.date || null,
        clubId: event.clubId,
      },

      total: attendees.length,
      attendees,
    });
  } catch (error) {
    console.error("OPERATIONS BENEFITS GET ERROR:", error);

    return response(
      "Unable to fetch event benefits.",
      500
    );
  }
}

/**
 * POST
 * /api/operations/events/:eventId/benefits
 *
 * Body:
 * {
 *   memberId,
 *   membershipId,
 *   item
 * }
 *
 * Creates a PENDING_CONFIRMATION record.
 *
 * IMPORTANT:
 * Each member can receive each benefit only ONCE
 * across all events and memberships.
 */
export async function POST(request, { params }) {
  try {
    const session = await auth();

    if (!session?.user) {
      return response("Unauthorized.", 401);
    }

    const { eventId } = await params;
    const eventObjectId = asObjectId(eventId);

    if (!eventObjectId) {
      return response("Invalid event ID.", 400);
    }

    const db = await getDB();

    const event = await db.collection("events").findOne({
      _id: eventObjectId,
    });

    if (!event) {
      return response("Event not found.", 404);
    }

    const authorization = await authorizeEventOperator({
      db,
      session,
      event,
    });

    if (!authorization.allowed) {
      return response(authorization.message, 403);
    }

    const body = await request.json();

    const memberId = asObjectId(body?.memberId);
    const membershipId = asObjectId(body?.membershipId);
    const item = String(body?.item || "");

    if (!memberId || !membershipId || !ALLOWED_ITEMS.has(item)) {
      return response(
        "Invalid benefit dispatch request.",
        400
      );
    }

    // Confirm this member actually attended this event.
    const attendance = await db.collection("attendance").findOne({
      eventId: eventObjectId,
      status: "PRESENT",
      $or: [
        { memberId },
        { guestMemberId: memberId },
      ],
    });

    if (!attendance) {
      return response(
        "Present attendee not found for this event.",
        404
      );
    }

    // Confirm membership belongs to this member.
    const membership = await db.collection("memberships").findOne({
      _id: membershipId,
      $or: memberIdConditions(memberId),
    });

    if (!membership) {
      return response(
        "Membership not found for this member.",
        404
      );
    }

    // Ensure selected membership is eligible.
    const eligibleBenefits = getEligibleBenefits(membership);

    if (eligibleBenefits[item] !== true) {
      return response(
        `${item} is not included in this membership.`,
        400,
        { eligibleBenefits }
      );
    }

    const members = db.collection("members");
    const confirmations = db.collection("benefit_confirmations");

    // Verify member exists and load lifetime receipt history.
    const member = await members.findOne(
      { _id: memberId },
      {
        projection: {
          benefitReceipts: 1,
          name: 1,
        },
      }
    );

    if (!member) {
      return response("Member not found.", 404);
    }

    // IMPORTANT:
    // Check lifetime receipt first.
    // If the member received this item at ANY previous event,
    // Operations cannot distribute it again.
    if (member.benefitReceipts?.[item]?.received === true) {
      return response(
        "This member has already received this benefit previously. Each benefit can only be distributed once across all events.",
        409,
        {
          item,
          alreadyReceived: true,
          confirmedAt:
            member.benefitReceipts[item].confirmedAt || null,
        }
      );
    }

    // Check ALL events, not only the current event.
    // A pending distribution at another event also blocks
    // creating another distribution for this benefit.
    const previousDispatch = await confirmations.findOne({
      $and: [
        {
          $or: memberIdConditions(memberId),
        },
        {
          item,
        },
      ],
    });

    if (previousDispatch) {
      return response(
        previousDispatch.status === "CONFIRMED"
          ? "This member has already confirmed receipt of this benefit."
          : "This benefit has already been marked as given and is awaiting member confirmation.",
        409,
        {
          item,
          confirmation: previousDispatch,
        }
      );
    }

    const now = new Date();

    const record = {
      memberId,
      membershipId,
      eventId: eventObjectId,
      attendanceId: attendance._id,

      item,

      status: "PENDING_CONFIRMATION",

      givenBy: authorization.operatorId,
      givenAt: now,

      confirmedAt: null,
      confirmedBy: null,

      createdAt: now,
      updatedAt: now,
    };

    const result = await confirmations.insertOne(record);

    return NextResponse.json(
      {
        success: true,

        message:
          "Benefit marked as given. Waiting for member confirmation.",

        confirmation: {
          ...record,
          _id: result.insertedId,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("OPERATIONS BENEFITS POST ERROR:", error);

    if (error?.code === 11000) {
      return response(
        "This benefit has already been marked as given.",
        409
      );
    }

    return response(
      "Unable to mark benefit as given.",
      500
    );
  }
}
