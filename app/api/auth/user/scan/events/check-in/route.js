
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

const EVENT_TIME_ZONE = "Asia/Kolkata";

function response(message, status = 400, extra = {}) {
  return NextResponse.json({ success: false, message, ...extra }, { status });
}

function asId(value) {
  const id = value?.toString();
  return id && ObjectId.isValid(id) ? new ObjectId(id) : null;
}

const idString = (value) => (value ? value.toString() : "");
const normalizeMobile = (value) =>
  String(value || "").replace(/\D/g, "").slice(-10);

function eventDateKey(value) {
  if (!value) return "";

  if (typeof value === "string") {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function isCommunityEvent(event) {
  return (
    event?.isCommunityEvent === true ||
    event?.isCommunityEventVolAccess === true ||
    [event?.eventType, event?.category, event?.type].some(
      (v) => String(v || "").toUpperCase() === "COMMUNITY"
    )
  );
}

const planName = (m) =>
  String(m?.plan || m?.planName || m?.type || "").toUpperCase();

function isUnexpired(membership, now) {
  if (!membership.endDate) return true;
  const end = new Date(membership.endDate);
  return !Number.isNaN(end.getTime()) && end > now;
}

/* -------------------------------------------------------
   SCANNER AUTHORIZATION
------------------------------------------------------- */

async function authorizeScanner({ db, session, event }) {
  const deny = (message) => ({ allowed: false, message });

  const operatorId = asId(
    session.user.memberId || session.user.id || session.user._id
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

  const clubId = asId(event.clubId);
  if (!clubId) {
    return deny("This event is not assigned to a valid club.");
  }

  const club = await db.collection("clubs").findOne({ _id: clubId });
  if (!club) {
    return deny("The club assigned to this event could not be found.");
  }

  const matches = (value) => {
    if (!value) return false;
    if (Array.isArray(value)) return value.some(matches);
    if (typeof value === "object" && value._id) return matches(value._id);
    return idString(value) === operatorId.toString();
  };

  const roles = [
    operator.role,
    operator.profile,
    ...(Array.isArray(operator.roles) ? operator.roles : []),
  ]
    .filter(Boolean)
    .map((r) => String(r).toUpperCase());

  const allowed = {
    allowed: true,
    operatorId,
    clubId: club._id,
  };

  if (roles.includes("SUPERCOACH")) {
    return [
      "superCoachId",
      "superCoachMemberId",
      "superCoachIds",
    ].some((f) => matches(club[f]))
      ? allowed
      : deny(
          "Not authorised. You are not the SuperCoach assigned to this event's club."
        );
  }

  if (!matches(club.coachIds)) {
    return deny(
      "Not authorised. You are not assigned as a coach to this event's club."
    );
  }

  const memberships = await db
    .collection("memberships")
    .find({
      memberId: { $in: [operatorId, operatorId.toString()] },
      clubId: { $in: [club._id, club._id.toString()] },
      status: "ACTIVE",
    })
    .toArray();

  const now = new Date();

  return memberships.some(
    (m) => planName(m) === "CHARTER_COACH" && isUnexpired(m, now)
  )
    ? allowed
    : deny(
        "An active CHARTER_COACH membership for this club is required to scan."
      );
}

/* -------------------------------------------------------
   MEMBERSHIP HELPERS
------------------------------------------------------- */

async function findActiveMembership(db, memberId, now) {
  const memberships = await db
    .collection("memberships")
    .find({
      memberId,
      status: "ACTIVE",
    })
    .sort({ createdAt: -1, _id: -1 })
    .limit(30)
    .toArray();

  return memberships.find((m) => isUnexpired(m, now)) || null;
}

/* One identity per human, whichever QR is used. */
const personKeyFor = (member, mobile) =>
  normalizeMobile(member?.mobile || member?.phone || mobile) ||
  idString(member?._id);

/* -------------------------------------------------------
   ATTENDANCE LOCKS
------------------------------------------------------- */

async function claimLocks(db, locks, now) {
  const claimed = [];

  for (const lock of locks) {
    try {
      await db.collection("attendance_locks").insertOne({
        _id: lock.id,
        createdAt: now,
      });

      claimed.push(lock.id);
    } catch (error) {
      await releaseLocks(db, claimed);

      if (error?.code === 11000) {
        return { error: lock.error() };
      }

      throw error;
    }
  }

  return { claimed };
}

async function releaseLocks(db, ids) {
  if (ids.length) {
    await db.collection("attendance_locks").deleteMany({
      _id: { $in: ids },
    });
  }
}

const alreadyInEvent = () =>
  response(
    "This person has already checked in for this event.",
    409,
    { code: "ALREADY_CHECKED_IN" }
  );

const alreadyToday = () =>
  response(
    "This person has already checked in for an event on this day. Only one event per day is allowed.",
    409,
    { code: "DAILY_ATTENDANCE_LIMIT" }
  );

const freePassUsed = () =>
  response(
    "This person has already used their free visit. A membership is required.",
    409,
    { code: "FREE_PASS_USED" }
  );

async function checkAttendance({
  db,
  person,
  member,
  mobile,
  event,
  dateKey,
}) {
  const who = [{ personKey: person }];

  if (member) {
    who.push({ type: "MEMBER", memberId: member._id });
  }

  if (mobile) {
    who.push({ type: "GUEST", "guest.mobile": mobile });
  }

  const existing = await db.collection("attendance").findOne({
    $and: [
      { $or: who },
      {
        $or: [
          { eventId: event._id },
          { eventDateKey: dateKey },
        ],
      },
    ],
  });

  if (!existing) return null;

  return idString(existing.eventId) === idString(event._id)
    ? alreadyInEvent()
    : alreadyToday();
}

const dayLocks = (person, event, dateKey) => [
  {
    id: `event:${person}:${event._id}`,
    error: alreadyInEvent,
  },
  {
    id: `day:${person}:${dateKey}`,
    error: alreadyToday,
  },
];

const eventSummary = (event, dateKey) => ({
  id: event._id.toString(),
  name: event.name || event.title || "",
  date: dateKey,
  location: event.location || event.venue || "",
});

/* -------------------------------------------------------
   MEMBER CHECK-IN
------------------------------------------------------- */

async function checkMemberIn({
  db,
  member,
  membership,
  event,
  scanner,
  now,
}) {
  const dateKey = eventDateKey(event.date);

  if (!dateKey) {
    return response("The event has no valid date.", 400);
  }

  if (!membership) {
    return response(
      "No active membership found. The member must buy or renew a membership.",
      403,
      { code: "MEMBERSHIP_REQUIRED" }
    );
  }

  if (
    isCommunityEvent(event) &&
    (
      !["CHARTER", "CHARTER_MEMBERSHIP"].includes(
        planName(membership)
      ) ||
      membership.isCommunityEventVolAccess !== true
    )
  ) {
    return response(
      "Community events are available only to Charter members with community-event access.",
      403,
      { code: "CHARTER_MEMBERSHIP_REQUIRED" }
    );
  }

  const person = personKeyFor(member);

  const policyError = await checkAttendance({
    db,
    person,
    member,
    event,
    dateKey,
  });

  if (policyError) return policyError;

  const { claimed, error: lockError } = await claimLocks(
    db,
    dayLocks(person, event, dateKey),
    now
  );

  if (lockError) return lockError;

  let inserted;

  try {
    inserted = await db.collection("attendance").insertOne({
      memberId: member._id,
      personKey: person,
      eventId: event._id,
      clubId: scanner.clubId,
      type: "MEMBER",
      status: "PRESENT",
      membershipId: membership._id,
      membershipPlan: planName(membership),
      eventDateKey: dateKey,
      checkedInAt: now,
      checkedInBy: scanner.operatorId,
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    await releaseLocks(db, claimed);

    if (error?.code === 11000) return alreadyInEvent();

    throw error;
  }

  await db.collection("event_registrations").updateOne(
    {
      memberId: member._id,
      eventId: event._id,
      status: "REGISTERED",
      registrationType: "MEMBERSHIP",
    },
    {
      $set: {
        status: "ATTENDED",
        attendedAt: now,
        updatedAt: now,
      },
    }
  );

  return NextResponse.json({
    success: true,
    type: "MEMBER",
    message: "Member checked in successfully.",
    data: {
      attendanceId: inserted.insertedId.toString(),
      member: {
        id: member._id.toString(),
        name: member.name || "",
        mobile: member.mobile || member.phone || "",
        email: member.email || "",
      },
      membership: {
        plan: planName(membership),
        endDate: membership.endDate || null,
      },
      event: eventSummary(event, dateKey),
      clubId: scanner.clubId.toString(),
      checkedInAt: now,
    },
  });
}

/* -------------------------------------------------------
   GUEST CHECK-IN
------------------------------------------------------- */

async function checkGuestIn({
  db,
  registration,
  event,
  scanner,
  now,
  guestPass = null,
}) {
  if (registration.status !== "REGISTERED") {
    return response(
      "This guest registration is not active or has already been used.",
      409
    );
  }

  if (
    registration.registrationType !== "GUEST" &&
    registration.passUsage !== "GUEST"
  ) {
    return response(
      "This QR is not a guest registration. Scan the member's permanent QR instead.",
      400
    );
  }

  const dateKey = eventDateKey(event.date);

  if (!dateKey) {
    return response("The event has no valid date.", 400);
  }

  const hostMemberId = registration.memberId;

  const guestMobile = normalizeMobile(
    registration.guest?.mobile || guestPass?.guestMobile
  );

  const members = db.collection("members");

  const invite = await db.collection("guest_invites").findOne({
    registrationId: registration._id,
  });

  let guest = null;

  if (invite?.guestUserId) {
    guest = await members.findOne({
      _id: asId(invite.guestUserId),
    });
  }

  if (!guest && guestMobile) {
    guest = await members.findOne({
      mobile: guestMobile,
    });
  }

  if (!guest && !guestMobile && hostMemberId) {
    guest = await members.findOne({
      _id: asId(hostMemberId),
    });
  }

  const person = personKeyFor(
    guest,
    guestMobile || invite?.guestMobile
  );

  if (!person) {
    return response("Unable to identify the guest.", 400);
  }

  const mobile =
    guestMobile || normalizeMobile(guest?.mobile);

  const policyError = await checkAttendance({
    db,
    person,
    member: guest,
    mobile,
    event,
    dateKey,
  });

  if (policyError) return policyError;

  // Check whether this person has already used a free visit.
  const usedBefore = [{ personKey: person }];

  if (mobile) {
    usedBefore.push({ "guest.mobile": mobile });
  }

  if (guest) {
    usedBefore.push({ guestMemberId: guest._id });
  }

  if (
    guest?.isFreePassUsed === true ||
    (await db.collection("attendance").findOne({
      type: "GUEST",
      $or: usedBefore,
    }))
  ) {
    return freePassUsed();
  }

  const { claimed, error: lockError } = await claimLocks(
    db,
    [
      {
        id: `free:${person}`,
        error: freePassUsed,
      },
      ...dayLocks(person, event, dateKey),
    ],
    now
  );

  if (lockError) return lockError;

  const registrations = db.collection("event_registrations");
  const passes = db.collection("guest_passes");

  let registrationClaimed = false;
  let passClaimed = false;
  let inserted;

  const rollback = async () => {
    if (registrationClaimed) {
      await registrations.updateOne(
        { _id: registration._id },
        {
          $set: {
            status: "REGISTERED",
            attendedAt: null,
            "guest.status": "RESERVED",
            updatedAt: new Date(),
          },
        }
      );
    }

    if (passClaimed && guestPass) {
      await passes.updateOne(
        {
          _id: guestPass._id,
          status: "USED",
          eventId: event._id,
        },
        {
          $set: {
            status: "RESERVED",
            usedAt: null,
            usedBy: null,
            updatedAt: new Date(),
          },
        }
      );
    }

    await releaseLocks(db, claimed);
  };

  try {
    const regUpdate = await registrations.updateOne(
      {
        _id: registration._id,
        eventId: event._id,
        status: "REGISTERED",
      },
      {
        $set: {
          status: "ATTENDED",
          attendedAt: now,
          updatedAt: now,
          "guest.status": "ATTENDED",
        },
      }
    );

    if (regUpdate.modifiedCount !== 1) {
      await rollback();

      return response(
        "This registration has already been checked in or is no longer active.",
        409
      );
    }

    registrationClaimed = true;

    if (guestPass) {
      const passUpdate = await passes.updateOne(
        {
          _id: guestPass._id,
          status: "RESERVED",
          eventId: event._id,
        },
        {
          $set: {
            status: "USED",
            usedAt: now,
            usedBy: scanner.operatorId,
            updatedAt: now,
          },
        }
      );

      if (passUpdate.modifiedCount !== 1) {
        await rollback();

        return response(
          "The guest pass is no longer available.",
          409
        );
      }

      passClaimed = true;
    }

    inserted = await db.collection("attendance").insertOne({
      hostMemberId:
        invite?.inviterMemberId || hostMemberId,

      guestMemberId: guest?._id || null,

      ...(guest ? { memberId: guest._id } : {}),

      // IMPORTANT: use person here; personKey is the stored field.
      personKey: person,

      eventId: event._id,
      clubId: scanner.clubId,
      registrationId: registration._id,

      type: "GUEST",
      registrationType: "GUEST",
      status: "PRESENT",

      eventDateKey: dateKey,

      guestPassId: guestPass?._id || null,
      guestPassCode: guestPass?.code || null,

      guest: {
        name:
          registration.guest?.name ||
          guestPass?.guestName ||
          guest?.name ||
          "",
        mobile,
      },

      checkedInAt: now,
      checkedInBy: scanner.operatorId,
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    await rollback();

    if (error?.code === 11000) {
      return alreadyInEvent();
    }

    throw error;
  }

  if (guest) {
    await members.updateOne(
      { _id: guest._id },
      {
        $set: {
          isFreePassUsed: true,
          freePassUsedAt: now,
          updatedAt: now,
        },
      }
    );
  }

  await db.collection("guest_invites").updateOne(
    { registrationId: registration._id },
    {
      $set: {
        status: "ATTENDED",
        attendedAt: now,
        updatedAt: now,
      },
    }
  );

  return NextResponse.json({
    success: true,
    type: "GUEST",
    message: "Guest checked in successfully.",
    data: {
      attendanceId: inserted.insertedId.toString(),
      registrationId: registration._id.toString(),
      guestPassId: guestPass?._id?.toString() || null,

      member: {
        id: idString(
          invite?.inviterMemberId || hostMemberId
        ),
      },

      guest: {
        id: idString(guest?._id),
        name:
          guest?.name ||
          registration.guest?.name ||
          "",
      },

      event: eventSummary(event, dateKey),
      clubId: scanner.clubId.toString(),
      checkedInAt: now,
    },
  });
}

/* -------------------------------------------------------
   PERMANENT MEMBER QR: CREATE / FIND GUEST REGISTRATION
------------------------------------------------------- */

async function checkPermanentQrAsGuest({
  db,
  member,
  event,
  scanner,
  now,
}) {
  const passes = db.collection("guest_passes");
  const registrations = db.collection("event_registrations");

  // Find this member's free guest pass.
  const guestPass = await passes.findOne({
    memberId: member._id,
    type: "FREE",
  });

  if (!guestPass) {
    return response(
      "No free guest pass found for this member.",
      403,
      { code: "GUEST_PASS_NOT_FOUND" }
    );
  }

  if (guestPass.status === "USED") {
    return freePassUsed();
  }

  if (guestPass.status !== "AVAILABLE" &&
      guestPass.status !== "RESERVED") {
    return response(
      "This guest pass is not available.",
      409
    );
  }

  // A reserved pass can only be used for its reserved event.
  if (
    guestPass.status === "RESERVED" &&
    idString(guestPass.eventId) !== idString(event._id)
  ) {
    return response(
      "This guest pass is already reserved for another event.",
      409
    );
  }

  let reservedByThisRequest = false;
  let currentPass = guestPass;

  // Atomically reserve an available pass for this event.
  if (guestPass.status === "AVAILABLE") {
    const reserveResult = await passes.updateOne(
      {
        _id: guestPass._id,
        status: "AVAILABLE",
      },
      {
        $set: {
          status: "RESERVED",
          eventId: event._id,
          reservedAt: now,
          reservedBy: scanner.operatorId,
          updatedAt: now,
        },
      }
    );

    if (reserveResult.modifiedCount !== 1) {
      return response(
        "This guest pass has just been reserved or used. Please scan again.",
        409
      );
    }

    reservedByThisRequest = true;

    currentPass = {
      ...guestPass,
      status: "RESERVED",
      eventId: event._id,
      reservedAt: now,
      reservedBy: scanner.operatorId,
    };
  }

  // Look for an existing registration for this pass.
  let registration = await registrations.findOne({
    eventId: event._id,
    "guest.guestPassId": currentPass._id,
  });

  // Also support records where the pass ID is stored as a string.
  if (!registration) {
    registration = await registrations.findOne({
      eventId: event._id,
      "guest.guestPassId": currentPass._id.toString(),
    });
  }

  // Create a registration if this pass has not been registered yet.
  if (!registration) {
    const mobile = normalizeMobile(
      member.mobile || member.phone
    );

    try {
      const registrationDoc = {
  memberId: member._id,
  eventId: event._id,

  // Generate a unique registration QR code.
  qrCode: `ER-${new ObjectId().toString()}`,

  registrationType: "GUEST",
  passUsage: "GUEST",
  status: "REGISTERED",

  guest: {
    guestPassId: currentPass._id,
    name: member.name || "",
    mobile,
    status: "RESERVED",
  },

  createdAt: now,
  updatedAt: now,
};

      const result = await registrations.insertOne(
        registrationDoc
      );

      registration = {
        ...registrationDoc,
        _id: result.insertedId,
      };
    } catch (error) {
      // Only undo the reservation made by this request.
      if (reservedByThisRequest) {
        await passes.updateOne(
          {
            _id: currentPass._id,
            status: "RESERVED",
            eventId: event._id,
            reservedAt: now,
          },
          {
            $set: {
              status: "AVAILABLE",
              eventId: null,
              reservedAt: null,
              reservedBy: null,
              updatedAt: new Date(),
            },
          }
        );
      }

      throw error;
    }
  }

  if (registration.status !== "REGISTERED") {
    return response(
      "This guest registration has already been used.",
      409
    );
  }

  return checkGuestIn({
    db,
    registration,
    guestPass: currentPass,
    event,
    scanner,
    now,
  });
}

/* -------------------------------------------------------
   POST
------------------------------------------------------- */

export async function POST(request) {
  try {
    const session = await auth();

    if (!session?.user) {
      return response("Unauthorized.", 401);
    }

    const body = await request.json();

    const code = String(body?.code || "").trim();
    const eventId = String(body?.eventId || "").trim();

    if (!code) {
      return response("QR code is required.", 400);
    }

    if (!ObjectId.isValid(eventId)) {
      return response(
        "Select a valid event before scanning the QR.",
        400
      );
    }

    const db = await getDB();
    const now = new Date();

    const event = await db.collection("events").findOne({
      _id: new ObjectId(eventId),
      status: "PUBLISHED",
    });

    if (!event) {
      return response(
        "Event not found or unavailable.",
        404
      );
    }

    const scanner = await authorizeScanner({
      db,
      session,
      event,
    });

    if (!scanner.allowed) {
      return response(
        scanner.message,
        403,
        { code: "SCANNER_FORBIDDEN" }
      );
    }

    const upper = code.toUpperCase();

    const context = {
      db,
      event,
      scanner,
      now,
    };

    /* -----------------------------------------------
       GUEST PASS QR: GP-
    ------------------------------------------------ */

    if (upper.startsWith("GP-")) {
      const guestPass = await db.collection("guest_passes").findOne({
        code: upper,
        type: "FREE",
      });

      if (!guestPass) {
        return response("Guest pass not found.", 404);
      }

      if (
        idString(guestPass.eventId) !==
        idString(event._id)
      ) {
        return response(
          "This guest pass belongs to a different event.",
          400
        );
      }

      if (guestPass.status !== "RESERVED") {
        return response(
          "This guest pass is not reserved or has already been used.",
          409
        );
      }

      const registration = await db
        .collection("event_registrations")
        .findOne({
          eventId: event._id,
          "guest.guestPassId": guestPass._id,
          status: "REGISTERED",
        });

      if (!registration) {
        return response(
          "Guest registration for this event was not found.",
          404
        );
      }

      return checkGuestIn({
        ...context,
        registration,
        guestPass,
      });
    }

    /* -----------------------------------------------
       EVENT REGISTRATION QR: ER-
    ------------------------------------------------ */

    if (upper.startsWith("ER-")) {
      const registration = await db
        .collection("event_registrations")
        .findOne({
          eventId: event._id,
          qrCode: upper,
        });

      if (!registration) {
        return response(
          "Registration QR was not found for the selected event.",
          404
        );
      }

      if (
        registration.registrationType === "GUEST" ||
        registration.passUsage === "GUEST"
      ) {
        let guestPass = null;

        if (registration.guest?.guestPassId) {
          guestPass = await db.collection("guest_passes").findOne({
            _id: asId(registration.guest.guestPassId),
          });
        }

        return checkGuestIn({
          ...context,
          registration,
          guestPass,
        });
      }

      if (registration.status !== "REGISTERED") {
        return response(
          "This registration is cancelled or already used.",
          409
        );
      }

      const member = await db.collection("members").findOne({
        _id: registration.memberId,
        isActive: true,
      });

      if (!member) {
        return response(
          "Member not found or inactive.",
          404
        );
      }

      const membership = await findActiveMembership(
        db,
        member._id,
        now
      );

      return checkMemberIn({
        ...context,
        member,
        membership,
      });
    }

    /* -----------------------------------------------
       PERMANENT MEMBER QR
    ------------------------------------------------ */

    const member = await db.collection("members").findOne({
      $or: [
        { qrCode: code },
        { qrToken: code },
        { memberQrCode: code },
      ],
    });

    if (!member) {
      return response(
        "QR code not recognized. Scan the permanent Member QR or a valid guest QR.",
        404
      );
    }

    if (!member.isActive) {
      return response(
        "This member account is inactive.",
        403
      );
    }

    const membership = await findActiveMembership(
      db,
      member._id,
      now
    );

    // Active membership: normal member check-in.
    if (membership) {
      return checkMemberIn({
        ...context,
        member,
        membership,
      });
    }

    // No active membership: try the member's own free guest pass.
    return checkPermanentQrAsGuest({
      ...context,
      member,
    });
  } catch (error) {
    console.error("CHECK-IN ERROR:", error);

    return response(
      "Failed to process check-in.",
      500
    );
  }
}
