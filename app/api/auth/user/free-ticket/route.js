
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const memberId = session.user.memberId ||
      session.user.id ||
      session.user._id;

    if (!memberId || !ObjectId.isValid(memberId.toString())) {
      return NextResponse.json(
        { success: false, message: "Invalid member session." },
        { status: 401 }
      );
    }

    const db = await getDB();
    const memberObjectId = new ObjectId(memberId.toString());

    // Only return guest tickets belonging to the logged-in member.
    const registrations = await db
      .collection("event_registrations")
      .find({
        memberId: memberObjectId,
        registrationType: "GUEST",
        guestInviteId: { $exists: true, $ne: null },
        status: { $in: ["REGISTERED", "ATTENDED"] },
      })
      .sort({ registeredAt: -1 })
      .toArray();

    if (!registrations.length) {
      return NextResponse.json({
        success: true,
        tickets: [],
        message: "You do not have any free tickets.",
      });
    }

    const eventIds = [
      ...new Set(registrations.map((r) => r.eventId?.toString()).filter(Boolean)),
    ].map((id) => new ObjectId(id));

    const events = await db
      .collection("events")
      .find({ _id: { $in: eventIds } })
      .toArray();

    const eventMap = new Map(
      events.map((event) => [event._id.toString(), event])
    );

    const tickets = registrations.map((registration) => {
      const event = eventMap.get(registration.eventId?.toString());

      return {
        registrationId: registration._id.toString(),
        qrCode: registration.qrCode || null,
        status: registration.status,
        registrationType: registration.registrationType,
        registeredAt: registration.registeredAt || registration.createdAt,
        attendedAt: registration.attendedAt || null,

        guest: {
          name: registration.guest?.name || "",
          mobile: registration.guest?.mobile || "",
        },

        event: event
          ? {
              id: event._id.toString(),
              name: event.name || event.title || "",
              date: event.date || null,
              location: event.location || event.venue || "",
              image: event.image || event.banner || null,
            }
          : null,
      };
    });

    return NextResponse.json({
      success: true,
      tickets,
    });
  } catch (error) {
    console.error("FREE TICKET API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch your free tickets.",
      },
      { status: 500 }
    );
  }
}
