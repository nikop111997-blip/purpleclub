
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.memberId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const db = await getDB();

    const clubs = await db.collection("clubs")
      .find(
        { city: { $exists: true, $nin: ["", null] } },
        { projection: { city: 1 } }
      )
      .toArray();

    // Unique cities, ignoring case differences.
    const cityMap = new Map();

    clubs.forEach((club) => {
      const city = String(club.city || "").trim();

      if (city) {
        const key = city.toLowerCase();

        if (!cityMap.has(key)) {
          cityMap.set(key, city);
        }
      }
    });

    const cities = [...cityMap.values()].sort((a, b) =>
      a.localeCompare(b)
    );

    return NextResponse.json({
      success: true,
      cities,
    });
  } catch (error) {
    console.error("FETCH CITIES ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch cities" },
      { status: 500 }
    );
  }
}
