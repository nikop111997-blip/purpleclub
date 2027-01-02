import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

const EVENT_TIME_ZONE = "Asia/Kolkata";

function response(message, status = 400, extra = {}) {
  return NextResponse.json(
    { success: false, message, ...extra },
    { status }
  );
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
    if (typeof value === "object" && value._id) {
      return matches(value._id);
    }

    return idString(value) === operatorId.toString();
  };

  const roles = [
    operator.role,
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
    ].some((field) => matches(club[field]))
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
   COMMON HELPERS
------------------------------------------------------- */

async function findActiveMembership(db, memberId, now) {
  const memberships = await db
    .collection("memberships")
    .find({ memberId, status: "ACTIVE" })
    .sort({ createdAt: -1, _id: -1 })
    .limit(30)
    .toArray();

  return memberships.find((m) => isUnexpired(m, now)) || null;
}

const personKeyFor = (member, mobile) =>
  normalizeMobile(member?.mobile || member?.phone || mobile) ||
  idString(member?._id);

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
    who.push({ guestMemberId: member._id });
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
    (!["CHARTER", "CHARTER_MEMBERSHIP"].includes(
      planName(membership)
    ) ||
      membership.isCommunityEventVolAccess !== true)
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

   Supports:
   1. guest_passes
   2. guest_invites
   3. guest event registrations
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

  const members = db.collection("members");

  const invite = await db.collection("guest_invites").findOne({
    registrationId: registration._id,
  });

  /*
   * IMPORTANT:
   * For guest_passes, the actual guest is guestPass.memberId.
   * Do not identify the guest using registration.memberId or inviter.
   */
  let guest = null;

  if (guestPass?.memberId) {
    const passMemberId = asId(guestPass.memberId);

    if (!passMemberId) {
      return response("Guest pass has an invalid member ID.", 400);
    }

    guest = await members.findOne({
      _id: passMemberId,
      isActive: true,
    });

    if (!guest) {
      return response(
        "Guest pass owner was not found or is inactive.",
        404
      );
    }
  } else {
    // Existing guest invite flow.
    if (invite?.guestUserId) {
      guest = await members.findOne({
        _id: asId(invite.guestUserId),
        isActive: true,
      });
    }

    const inviteMobile = normalizeMobile(
      registration.guest?.mobile ||
        invite?.guestMobile
    );

    if (!guest && inviteMobile) {
      guest = await members.findOne({
        mobile: inviteMobile,
        isActive: true,
      });
    }

    if (!guest && !inviteMobile && hostMemberId) {
      guest = await members.findOne({
        _id: asId(hostMemberId),
        isActive: true,
      });
    }
  }

  const guestMobile = normalizeMobile(
    registration.guest?.mobile ||
      guestPass?.guestMobile ||
      invite?.guestMobile ||
      guest?.mobile ||
      guest?.phone
  );

  const person = personKeyFor(guest, guestMobile);

  if (!person) {
    return response("Unable to identify the guest.", 400);
  }

  const policyError = await checkAttendance({
    db,
    person,
    member: guest,
    mobile: guestMobile,
    event,
    dateKey,
  });

  if (policyError) return policyError;

  // A guest can use only one free visit across all events.
  const usedBefore = [{ personKey: person }];

  if (guestMobile) {
    usedBefore.push({ "guest.mobile": guestMobile });
  }

  if (guest) {
    usedBefore.push({ guestMemberId: guest._id });
  }

  const previousGuestAttendance =
    await db.collection("attendance").findOne({
      type: "GUEST",
      $or: usedBefore,
    });

  if (
    guest?.isFreePassUsed === true ||
    previousGuestAttendance
  ) {
    return freePassUsed();
  }

  const { claimed, error: lockError } = await claimLocks(
    db,
    [
      { id: `free:${person}`, error: freePassUsed },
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
        invite?.inviterMemberId ||
        (guestPass ? null : hostMemberId),

      guestMemberId: guest?._id || null,

      ...(guest ? { memberId: guest._id } : {}),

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
        mobile: guestMobile,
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

  // Mark the actual guest account, not the inviter.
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
          invite?.inviterMemberId ||
            (guestPass ? null : hostMemberId)
        ),
      },

      guest: {
        id: idString(guest?._id),
        name:
          guest?.name ||
          registration.guest?.name ||
          guestPass?.guestName ||
          "",
        mobile: guestMobile,
      },

      event: eventSummary(event, dateKey),
      clubId: scanner.clubId.toString(),
      checkedInAt: now,
    },
  });
}

/* -------------------------------------------------------
   POST: QR SCANNER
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
      return response("Event not found or unavailable.", 404);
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
    ----------------------------------------------- */

    if (upper.startsWith("GP-")) {
      const guestPass = await db.collection("guest_passes").findOne({
        code: upper,
        type: "FREE",
      });

      if (!guestPass) {
        return response("Guest pass not found.", 404);
      }

      // A USED pass can never be scanned again.
      if (guestPass.status === "USED") {
        return response(
          "This guest pass has already been used.",
          409
        );
      }

      /*
       * AVAILABLE:
       * eventId is null and the pass has not yet been reserved.
       * Reserve it for the currently selected event.
       */
      if (guestPass.status === "AVAILABLE") {
        if (guestPass.eventId) {
          return response(
            "This guest pass is already assigned to another event.",
            409
          );
        }

        const guestMemberId = asId(guestPass.memberId);

        if (!guestMemberId) {
          return response(
            "Guest pass does not have a valid member account.",
            400
          );
        }

        const guest = await db.collection("members").findOne({
          _id: guestMemberId,
          isActive: true,
        });

        if (!guest) {
          return response(
            "Guest pass owner was not found or is inactive.",
            404
          );
        }

        if (guest.isFreePassUsed === true) {
          return freePassUsed();
        }

        const guestMobile = normalizeMobile(guest.mobile);

        if (!guestMobile) {
          return response(
            "Guest account does not have a valid mobile number.",
            400
          );
        }

        // Atomically reserve the pass for this event.
        const reserveResult = await db.collection("guest_passes").updateOne(
          {
            _id: guestPass._id,
            status: "AVAILABLE",
            eventId: null,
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
            "This guest pass has already been claimed or scanned.",
            409
          );
        }

        // Create the registration for the pass owner.
        let registration;

        try {
          const registrationDoc = {
            memberId: guestMemberId,
            eventId: event._id,

            registrationType: "GUEST",
            passUsage: "GUEST",
            status: "REGISTERED",

            guest: {
              guestPassId: guestPass._id,
              name: guest.name || "",
              mobile: guestMobile,
              status: "RESERVED",
            },

            createdAt: now,
            updatedAt: now,
          };

          const registrationResult = await db
            .collection("event_registrations")
            .insertOne(registrationDoc);

          registration = {
            ...registrationDoc,
            _id: registrationResult.insertedId,
          };
        } catch (error) {
          // Registration creation failed. Restore the available pass.
          await db.collection("guest_passes").updateOne(
            {
              _id: guestPass._id,
              status: "RESERVED",
              eventId: event._id,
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

          throw error;
        }

        return checkGuestIn({
          ...context,
          registration,
          guestPass: {
            ...guestPass,
            status: "RESERVED",
            eventId: event._id,
          },
        });
      }

      /*
       * RESERVED:
       * Find the existing registration and check the guest in.
       */
      if (guestPass.status === "RESERVED") {
        if (idString(guestPass.eventId) !== eventId) {
          return response(
            "This guest pass belongs to a different event.",
            400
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

      return response(
        "This guest pass is not available for scanning.",
        409
      );
    }

    /* -----------------------------------------------
       EVENT REGISTRATION QR: ER-
    ----------------------------------------------- */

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
        return response("Member not found or inactive.", 404);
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
    ----------------------------------------------- */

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

    // No membership: check whether this account has a guest registration.
    const mobile = normalizeMobile(member.mobile);

    if (!membership && mobile) {
      const registration = await db
        .collection("event_registrations")
        .findOne({
          eventId: event._id,
          status: "REGISTERED",
          "guest.mobile": mobile,
          $or: [
            { registrationType: "GUEST" },
            { passUsage: "GUEST" },
          ],
        });

      if (registration) {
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
    }

    return checkMemberIn({
      ...context,
      member,
      membership,
    });
  } catch (error) {
    console.error("CHECK-IN ERROR:", error);

    return response(
      "Failed to process check-in.",
      500
    );
  }
}