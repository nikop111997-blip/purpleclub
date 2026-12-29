import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";

function idString(value) {
  if (!value) return "";
  if (typeof value === "object" && value._id) return idString(value._id);
  return value.toString();
}

function sameId(value, targetId) {
  if (!value || !targetId) return false;
  if (Array.isArray(value)) return value.some((item) => sameId(item, targetId));
  if (typeof value === "object" && value._id) return sameId(value._id, targetId);
  return idString(value) === idString(targetId);
}

function roleList(member) {
  return [member?.role, member?.profile, ...(Array.isArray(member?.roles) ? member.roles : [])]
    .filter(Boolean)
    .map((role) => String(role).toUpperCase());
}

function isSuperCoachAssigned(club, memberId) {
  return ["superCoachId", "superCoachMemberId", "superCoachIds"].some((field) =>
    sameId(club?.[field], memberId)
  );
}

function isCoachAssigned(club, memberId) {
  return sameId(club?.coachIds, memberId);
}

function isMembershipUsable(membership, now) {
  if (!membership || membership.status !== "ACTIVE") return false;
  const plan = String(membership.plan || membership.planName || membership.type || "").toUpperCase();
  if (plan !== "CHARTER_COACH") return false;
  if (!membership.endDate) return true;
  const endDate = new Date(membership.endDate);
  return !Number.isNaN(endDate.getTime()) && endDate > now;
}

async function hasActiveCoachMembership(db, memberId, clubId, now) {
  const memberIds = [memberId, memberId.toString()];
  const clubIds = [clubId, clubId.toString()];
  const memberships = await db.collection("memberships").find({
    memberId: { $in: memberIds },
    clubId: { $in: clubIds },
    status: "ACTIVE",
  }).toArray();
  return memberships.some((membership) => isMembershipUsable(membership, now));
}

function serializeEvent(event, club) {
  return {
    ...event,
    _id: idString(event._id),
    clubId: idString(event.clubId),
    club: club ? { _id: idString(club._id), name: club.name || "" } : null,
  };
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, authorized: false, message: "Please sign in to access the scanner." },
        { status: 401 }
      );
    }

    const rawMemberId = session.user.memberId || session.user.id || session.user._id;
    if (!rawMemberId || !ObjectId.isValid(idString(rawMemberId))) {
      return NextResponse.json(
        { success: false, authorized: false, message: "Your account could not be verified." },
        { status: 403 }
      );
    }

    const memberId = new ObjectId(idString(rawMemberId));
    const db = await getDB();
    const member = await db.collection("members").findOne({ _id: memberId, isActive: true });

    if (!member) {
      return NextResponse.json(
        { success: false, authorized: false, message: "Your active member account could not be found." },
        { status: 403 }
      );
    }

    const now = new Date();
    const clubs = await db.collection("clubs").find({}).toArray();
    const superCoach = roleList(member).includes("SUPERCOACH");
    const eligibleClubs = [];

    for (const club of clubs) {
      if (superCoach) {
        if (isSuperCoachAssigned(club, memberId)) eligibleClubs.push(club);
        continue;
      }

      // Assigned coaches must be in this club's coachIds AND have an
      // active CHARTER_COACH membership for this same club.
      if (!isCoachAssigned(club, memberId)) continue;
      if (await hasActiveCoachMembership(db, memberId, club._id, now)) {
        eligibleClubs.push(club);
      }
    }

    if (!eligibleClubs.length) {
      return NextResponse.json(
        {
          success: false,
          authorized: false,
          member: { _id: idString(member._id), name: member.name || "", role: member.role || "USER" },
          scannerRole: superCoach ? "SUPERCOACH" : "COACH",
          message: superCoach
            ? "You are not assigned as a SuperCoach to any club."
            : "Scanner access requires assignment in a club's coachIds and an active CHARTER_COACH membership for that same club.",
        },
        { status: 403 }
      );
    }

    const clubIds = eligibleClubs.flatMap((club) => [club._id, club._id.toString()]);
    const events = await db.collection("events").find({
      clubId: { $in: clubIds },
    }).sort({ date: 1, startTime: 1, createdAt: -1 }).toArray();

    const clubById = new Map(eligibleClubs.map((club) => [idString(club._id), club]));
    const formattedEvents = events.map((event) =>
      serializeEvent(event, clubById.get(idString(event.clubId)))
    );

    return NextResponse.json({
      success: true,
      authorized: true,
      scannerRole: superCoach ? "SUPERCOACH" : "COACH",
      member: {
        _id: idString(member._id),
        name: member.name || "",
        role: member.role || "USER",
      },
      clubs: eligibleClubs.map((club) => ({ _id: idString(club._id), name: club.name || "", city: club.city || "" })),
      events: formattedEvents,
      message: formattedEvents.length ? "Only events from your assigned club(s) are shown." : "No events are available for your assigned club(s).",
    });
  } catch (error) {
    console.error("SCAN EVENTS GET ERROR:", error);
    return NextResponse.json(
      { success: false, authorized: false, message: "Unable to load scanner events." },
      { status: 500 }
    );
  }
}
