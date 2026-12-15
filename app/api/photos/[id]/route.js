import { ObjectId } from "mongodb";
import { getDB } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(_request, { params }) {
  const { id } = await params;

  if (!ObjectId.isValid(id)) {
    return new Response("Not found", { status: 404 });
  }

  const db = await getDB();
  const doc = await db
    .collection("profile_photos")
    .findOne({ _id: new ObjectId(id) }, { projection: { data: 1, contentType: 1 } });

  if (!doc) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(Buffer.from(doc.data.buffer), {
    headers: {
      "Content-Type": doc.contentType || "image/jpeg",
      // Every upload gets a new id, so the URL never changes content
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}