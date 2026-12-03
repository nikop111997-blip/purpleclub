import { NextResponse } from "next/server";

import { getDB } from "@/lib/db";

// Region slugs that expand to several cities.
const CITY_GROUPS = {
  "delhi-ncr": {
    label: "Delhi NCR",
    cities: ["Delhi", "New Delhi", "Gurgaon", "Gurugram", "Noida", "Faridabad"],
  },
};
CITY_GROUPS["ncr"] = CITY_GROUPS["delhi-ncr"];

// GET /api/faridabad/member  or  /api/delhi-ncr/member
export async function GET(_request, { params }) {
  try {
    const { city } = await params;
    const slug = decodeURIComponent(city)
      .trim()
      .toLowerCase()
      .replace(/[\s_]+/g, "-");

    if (!slug) {
      return NextResponse.json(
        { success: false, message: "City is required" },
        { status: 400 }
      );
    }

    const group = CITY_GROUPS[slug];
    const cityNames = group ? group.cities : [slug.replace(/-/g, " ")];
    const label = group ? group.label : toTitle(slug.replace(/-/g, " "));

    // "navi-mumbai" must also match "Navi Mumbai" / "navi-mumbai"
    const cityRegexes = cityNames.map(
      (name) =>
        new RegExp(
          `^${name.split(/\s+/).map(escapeRegex).join("[\\s-]+")}$`,
          "i"
        )
    );

    const db = await getDB();

    const rows = await db
      .collection("memberships")
      .aggregate([
        {
          $match: {
            plan: { $in: ["CHARTER_MEMBERSHIP", "CHARTER_COACH"] },
            status: "ACTIVE",
          },
        },
        {
          $lookup: {
            from: "members",
            localField: "memberId",
            foreignField: "_id",
            as: "member",
          },
        },
        { $unwind: "$member" },
        {
          $match: {
            $or: [
              { "member.city": { $in: cityRegexes } },
              { "member.profile.city": { $in: cityRegexes } },
            ],
          },
        },
        {
          $project: {
            _id: 0,
            id: { $toString: "$member._id" },
            name: "$member.name",
            city: { $ifNull: ["$member.city", "$member.profile.city"] },
            photo: "$member.profile.photo",
            plan: "$plan",
            startDate: "$startDate",
          },
        },
        { $sort: { startDate: 1 } },
      ])
      .toArray();

    // one card per person
    const seen = new Set();
    const members = rows.filter((m) => !seen.has(m.id) && seen.add(m.id));

    return NextResponse.json({
      success: true,
      city: label,
      count: members.length,
      members,
    });
  } catch (error) {
    console.error("CITY MEMBERS ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch members" },
      { status: 500 }
    );
  }
}

function toTitle(value) {
  return value.replace(/\b\w/g, (c) => c.toUpperCase());
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}