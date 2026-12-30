import { NextResponse } from "next/server";
import { GridFSBucket, ObjectId } from "mongodb";

export const REVIEW_COLLECTION = "attendance_reviews";
export const PHOTO_BUCKET = "review_photos";
export const MAX_REVIEW_PHOTOS = 5;

export function respond(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export function parseObjectId(value) {
  const raw = String(value ?? "");
  if (!ObjectId.isValid(raw)) return null;
  const id = new ObjectId(raw);
  return id.toHexString() === raw.toLowerCase() ? id : null;
}

export async function resolveMember(db, session) {
  const identifiers = [
    session?.user?.memberId,
    session?.user?.id,
    session?.user?._id,
  ].filter((value) => value != null && String(value).trim());

  for (const identifier of identifiers) {
    const rawId = String(identifier);
    const objectId = parseObjectId(rawId);
    const conditions = [{ _id: rawId }];
    if (objectId) conditions.push({ _id: objectId });

    const member = await db
      .collection("members")
      .findOne({ $or: conditions }, { projection: { _id: 1 } });

    if (member) return member;
  }

  return null;
}

export async function findOwnedAttendance(db, attendanceId, memberId) {
  // Accepts the attendance _id or its registrationId
  const objectId = parseObjectId(attendanceId);
  if (!objectId) return null;

  const ownerConditions = [{ memberId: String(memberId) }];
  const memberObjectId = parseObjectId(memberId);
  if (memberObjectId) ownerConditions.push({ memberId: memberObjectId });

  const record = await db.collection("attendance").findOne({
    $and: [
      { $or: [{ _id: objectId }, { registrationId: objectId }] },
      { $or: ownerConditions },
    ],
  });

  if (!record) {
    console.log("REVIEW LOOKUP FAILED", {
      attendanceId,
      memberId: String(memberId),
    });
    return null;
  }

  const status = String(record.status ?? "").toUpperCase();
  const isCheckedIn =
    Boolean(record.checkedInAt) ||
    Boolean(record.attendedAt) ||
    record.checkedIn === true ||
    record.isCheckedIn === true ||
    ["PRESENT", "ATTENDED", "CHECKED_IN"].includes(status);

  if (!isCheckedIn) return null;

  const event = record.eventId
    ? await db.collection("events").findOne({ _id: record.eventId })
    : null;

  return { ...record, eventName: event?.name || event?.title || "" };
}

export function getPhotoBucket(db) {
  return new GridFSBucket(db, { bucketName: PHOTO_BUCKET });
}

export function photoUrl(id) {
  return `/api/review-photos/${id}`;
}