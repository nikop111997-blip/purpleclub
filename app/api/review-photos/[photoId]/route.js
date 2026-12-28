import { Readable } from "node:stream";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import {
  PHOTO_BUCKET,
  REVIEW_COLLECTION,
  getPhotoBucket,
  parseObjectId,
  resolveMember,
  respond,
} from "@/lib/review-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function findOwnedPhoto(params) {
  const session = await auth();
  if (!session?.user) {
    return { error: respond({ success: false, message: "Please log in." }, 401) };
  }

  const db = await getDB();
  const member = await resolveMember(db, session);
  const { photoId } = await params;
  const id = parseObjectId(photoId);

  const photo =
    member && id
      ? await db.collection(`${PHOTO_BUCKET}.files`).findOne({
          _id: id,
          "metadata.memberId": String(member._id),
        })
      : null;

  if (!photo) {
    return { error: respond({ success: false, message: "Photo not found." }, 404) };
  }

  return { db, photo };
}

export async function GET(request, { params }) {
  try {
    const { db, photo, error } = await findOwnedPhoto(params);
    if (error) return error;

    const stream = getPhotoBucket(db).openDownloadStream(photo._id);

    return new Response(Readable.toWeb(stream), {
      headers: {
        "Content-Type": photo.metadata.contentType,
        "Content-Length": String(photo.length),
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("GET REVIEW PHOTO ERROR:", error);
    return respond({ success: false, message: "Unable to load the photo." }, 500);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { db, photo, error } = await findOwnedPhoto(params);
    if (error) return error;

    const inUse = await db.collection(REVIEW_COLLECTION).findOne({
      attendanceId: photo.metadata.attendanceId,
      memberId: photo.metadata.memberId,
      photoIds: String(photo._id),
    });

    if (inUse) {
      return respond(
        { success: false, message: "Remove this photo by saving your review without it." },
        409
      );
    }

    await getPhotoBucket(db).delete(photo._id);
    return respond({ success: true });
  } catch (error) {
    console.error("DELETE REVIEW PHOTO ERROR:", error);
    return respond({ success: false, message: "Unable to delete the photo." }, 500);
  }
}