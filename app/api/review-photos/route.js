import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import {
  MAX_REVIEW_PHOTOS,
  PHOTO_BUCKET,
  findOwnedAttendance,
  getPhotoBucket,
  photoUrl,
  resolveMember,
  respond,
} from "@/lib/review-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 3 * 1024 * 1024;

const fail = (message, status = 400) => respond({ success: false, message }, status);

// Trust the file's first bytes, not the type the browser reports.
function imageType(buffer) {
  if (buffer.subarray(0, 3).toString("hex") === "ffd8ff") return "image/jpeg";
  if (buffer.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "image/png";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
    return "image/webp";
  }
  return null;
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) return fail("Please log in to add photos.", 401);

    const db = await getDB();
    const member = await resolveMember(db, session);
    if (!member) return fail("Member account not found.", 404);

    let form;
    try {
      form = await request.formData();
    } catch {
      return fail("Send the photo as form data.");
    }

    const attendance = await findOwnedAttendance(db, form.get("attendanceId"), member._id);
    if (!attendance) {
      return fail("You can review only experiences with a confirmed check-in.", 403);
    }

    const file = form.get("photo") || form.get("file") || form.get("photos");
    if (!file || typeof file.arrayBuffer !== "function") return fail("Select a photo.");
    if (file.size > MAX_BYTES) return fail("Each photo must be 5 MB or smaller.", 413);

    const buffer = Buffer.from(await file.arrayBuffer());
    const contentType = imageType(buffer);
    if (!contentType) return fail("Only JPG, PNG and WEBP photos are allowed.", 415);

    const metadata = {
      attendanceId: String(attendance._id),
      memberId: String(member._id),
      contentType,
    };

    // Allows replacing photos before saving; unused ones are removed on save.
    const count = await db.collection(`${PHOTO_BUCKET}.files`).countDocuments({
      "metadata.attendanceId": metadata.attendanceId,
      "metadata.memberId": metadata.memberId,
    });
    if (count >= MAX_REVIEW_PHOTOS * 2) {
      return fail("Too many uploads. Save your review, then add more.");
    }

    const stream = getPhotoBucket(db).openUploadStream(file.name || "photo", { metadata });
    await new Promise((resolve, reject) => {
      stream.once("finish", resolve);
      stream.once("error", reject);
      stream.end(buffer);
    });

    const id = String(stream.id);
    return respond({ success: true, id, url: photoUrl(id), photo: { id, url: photoUrl(id) } }, 201);
  } catch (error) {
    console.error("UPLOAD REVIEW PHOTO ERROR:", error);
    return fail("Unable to upload the photo.", 500);
  }
}