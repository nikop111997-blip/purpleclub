import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import {
  MAX_REVIEW_PHOTOS,
  PHOTO_BUCKET,
  REVIEW_COLLECTION,
  findOwnedAttendance,
  getPhotoBucket,
  parseObjectId,
  photoUrl,
  resolveMember,
  respond,
} from "@/lib/review-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const ALLOWED_HIGHLIGHTS = [
  "Great experience",
  "Amazing trainer",
  "Welcoming community",
  "Well organised",
  "Fun and engaging",
  "Great venue",
];

const ALLOWED_TAGS = ["Venue", "Trainer", "Community", "Activity", "Other"];

function fail(message, status = 400) {
  return respond({ success: false, message }, status);
}

function serializeReview(review) {
  if (!review) return null;

  return {
    eventId: review.eventId || null,
    rating: review.rating,
    highlights: review.highlights || [],
    review: review.review || "",
    photos: (review.photoIds || []).map((id) => ({
      id,
      url: photoUrl(id),
      tag: review.photoTags?.[id] || "",
    })),
    createdAt: review.createdAt || null,
    updatedAt: review.updatedAt || null,
  };
}

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) return fail("Please log in to view reviews.", 401);

    const db = await getDB();
    const member = await resolveMember(db, session);
    if (!member) return fail("Member account not found.", 404);

    const attendanceId = new URL(request.url).searchParams.get("attendanceId");
    if (!parseObjectId(attendanceId)) return fail("A valid attendance ID is required.");

    const attendance = await findOwnedAttendance(db, attendanceId, member._id);
    if (!attendance) {
      return fail("This attended experience could not be verified for your account.", 403);
    }

    const review = await db.collection(REVIEW_COLLECTION).findOne({
      attendanceId: String(attendance._id),
      memberId: String(member._id),
    });

    return respond({ success: true, review: serializeReview(review) });
  } catch (error) {
    console.error("GET ATTENDANCE REVIEW ERROR:", error);
    return fail("Unable to load your review.", 500);
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) return fail("Please log in to submit a review.", 401);

    const db = await getDB();
    const member = await resolveMember(db, session);
    if (!member) return fail("Member account not found.", 404);

    let body;
    try {
      body = await request.json();
    } catch {
      return fail("Invalid request body.");
    }

    const attendanceId = String(body?.attendanceId ?? "").trim();
    const rating = Number(body?.rating);
    const reviewText = String(body?.review ?? "").trim();
    const highlights = Array.isArray(body?.highlights)
      ? [...new Set(body.highlights.map((item) => String(item).trim()))].filter(Boolean)
      : [];

    if (!parseObjectId(attendanceId)) return fail("A valid attendance ID is required.");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return fail("Select a rating from 1 to 5 stars.");
    }
    if (reviewText.length > 1000) {
      return fail("Your review must be 1000 characters or fewer.");
    }
    if (highlights.some((item) => !ALLOWED_HIGHLIGHTS.includes(item))) {
      return fail("Invalid review option selected.");
    }

    const attendance = await findOwnedAttendance(db, attendanceId, member._id);
    if (!attendance) {
      return fail("You can review only experiences with a confirmed check-in.", 403);
    }

    const filter = {
      attendanceId: String(attendance._id),
      memberId: String(member._id),
    };

    const existing = await db.collection(REVIEW_COLLECTION).findOne(filter);

    // Omitting photoIds keeps the saved photos; sending [] removes them.
    if (body.photoIds !== undefined && !Array.isArray(body.photoIds)) {
      return fail("Invalid photo list.");
    }

    const photoIds = body.photoIds
      ? [...new Set(body.photoIds.map((id) => String(id).toLowerCase()))]
      : existing?.photoIds || [];

    if (photoIds.length > MAX_REVIEW_PHOTOS) {
      return fail(`Add up to ${MAX_REVIEW_PHOTOS} photos.`);
    }

    const objectIds = photoIds.map(parseObjectId);
    if (objectIds.includes(null)) return fail("Invalid photo selected.");

    // Every photo must belong to this member and this attendance.
    const files = db.collection(`${PHOTO_BUCKET}.files`);
    const ownerFilter = {
      "metadata.attendanceId": filter.attendanceId,
      "metadata.memberId": filter.memberId,
    };

    const owned = await files.countDocuments({ ...ownerFilter, _id: { $in: objectIds } });
    if (owned !== objectIds.length) return fail("Invalid photo selected.");

    if (!reviewText && !highlights.length && !photoIds.length) {
      return fail("Select a review option, add a photo or write a short review.");
    }

    // Keep only allowed tags for photos that are part of this review.
    const sentTags = body.photoTags ?? existing?.photoTags ?? {};
    const photoTags = Object.fromEntries(
      photoIds
        .filter((id) => ALLOWED_TAGS.includes(sentTags[id]))
        .map((id) => [id, sentTags[id]])
    );

    const now = new Date();

    await db.collection(REVIEW_COLLECTION).updateOne(
      filter,
      {
        $set: {
          ...filter,
          eventId: attendance.eventId ? String(attendance.eventId) : null,
          eventName: attendance.eventName || "",
          rating,
          highlights,
          review: reviewText,
          photoIds,
          photoTags,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    // Delete uploads this review no longer uses. A failure here must not fail the save.
    try {
      const unused = await files.find({ ...ownerFilter, _id: { $nin: objectIds } }).toArray();
      const bucket = getPhotoBucket(db);
      for (const item of unused) await bucket.delete(item._id);
    } catch (error) {
      console.error("REVIEW PHOTO CLEANUP ERROR:", error);
    }

    const saved = await db.collection(REVIEW_COLLECTION).findOne(filter);

    return respond({
      success: true,
      message: "Your review has been saved.",
      review: serializeReview(saved),
    });
  } catch (error) {
    console.error("POST ATTENDANCE REVIEW ERROR:", error);
    return fail("Unable to save your review.", 500);
  }
}