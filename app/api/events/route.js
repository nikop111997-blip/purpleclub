
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { ObjectId } from "mongodb";

function toDateString(value) {
  if (!value) return "";

  if (value instanceof Date) {
    return [
      value.getFullYear(),
      String(value.getMonth() + 1).padStart(2, "0"),
      String(value.getDate()).padStart(2, "0"),
    ].join("-");
  }

  return String(value).slice(0, 10);
}

export async function GET(request) {
  try {
    const session = await auth();

    if (!session?.user?.memberId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!ObjectId.isValid(session.user.memberId)) {
      return NextResponse.json(
        { success: false, message: "Invalid member" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const city = (searchParams.get("city") || "").trim();

    if (!city) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a city",
          events: [],
        },
        { status: 400 }
      );
    }

    const db = await getDB();

    const today = toDateString(new Date());

    // Find clubs belonging to the selected city.
    const clubs = await db.collection("clubs")
      .find({
        city: { $regex: `^${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
      })
      .project({
        name: 1,
        city: 1,
        area: 1,
        location: 1,
      })
      .toArray();

    const clubMap = new Map(
      clubs.map((club) => [
        club._id.toString(),
        club,
      ])
    );

    const clubIds = clubs.map((club) => club._id);

    if (!clubIds.length) {
      return NextResponse.json({
        success: true,
        events: [],
      });
    }

    // Fetch published events belonging to those clubs.
    const allEvents = await db.collection("events")
      .find({
        status: "PUBLISHED",
        clubId: { $in: clubIds },
      })
      .sort({ date: 1 })
      .toArray();

    const events = allEvents
      .filter((event) => {
        const eventDate = toDateString(event.date);
        return eventDate && eventDate >= today;
      })
      .map((event) => {
        const club = event.clubId
          ? clubMap.get(event.clubId.toString())
          : null;

        return {
          id: event._id.toString(),
          name: event.name || event.title || "Purple Experience",
          description: event.description || "",
          date: toDateString(event.date),
          startTime: event.startTime || "",
          endTime: event.endTime || "",
          location:
            event.location ||
            event.venue ||
            club?.location ||
            "",
          city: club?.city || event.city || "",
          clubId: event.clubId?.toString() || "",
          clubName: club?.name || event.clubName || "Purple Club",
          capacity: event.capacity || 0,
          image: event.image || "/cheer.png",
        };
      });

    return NextResponse.json({
      success: true,
      events,
      total: events.length,
    });

  } catch (error) {
    console.error("FETCH EVENTS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch events",
      },
      { status: 500 }
    );
  }
}
