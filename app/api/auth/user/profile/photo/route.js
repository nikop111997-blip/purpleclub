import { NextResponse } from "next/server";
import { ObjectId, Binary } from "mongodb";

import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export const runtime = "nodejs";

const URL_PREFIX = "/api/photos/";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.memberId) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const memberId = session.user.memberId;
    if (!ObjectId.isValid(memberId)) {
      return NextResponse.json({ success: false, message: "Invalid user session" }, { status: 400 });
    }

    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || typeof file === "string") {
      return NextResponse.json({ success: false, message: "Image is required" }, { status: 400 });
    }
    if (file.type !== "image/jpeg") {
      return NextResponse.json({ success: false, message: "Please upload a JPEG image" }, { status: 400 });
    }
    if (file.size > 500 * 1024) {
      return NextResponse.json({ success: false, message: "Image must be under 500 KB" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Check real JPEG magic bytes
    if (!(buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)) {
      return NextResponse.json({ success: false, message: "Invalid image file" }, { status: 400 });
    }

    const db = await getDB();
    const users = db.collection("members");
    const photos = db.collection("profile_photos");

    const user = await users.findOne({ _id: new ObjectId(memberId) });
    if (!user) {
      return NextResponse.json({ success: false, message: "Member not found" }, { status: 404 });
    }

    const { insertedId } = await photos.insertOne({
      memberId: new ObjectId(memberId),
      contentType: "image/jpeg",
      size: buffer.length,
      data: new Binary(buffer),
      createdAt: new Date(),
    });

    const url = `${URL_PREFIX}${insertedId.toString()}`;

    await users.updateOne(
      { _id: new ObjectId(memberId) },
      { $set: { image: url, "profile.photo": url, updatedAt: new Date() } }
    );

    // Delete the previous photo (ignore old external/Blob URLs)
    const old = user.image;
    if (typeof old === "string" && old.startsWith(URL_PREFIX)) {
      const oldId = old.slice(URL_PREFIX.length);
      if (ObjectId.isValid(oldId)) {
        await photos.deleteOne({ _id: new ObjectId(oldId), memberId: new ObjectId(memberId) });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Profile photo updated successfully",
      image: url,
    });
  } catch (error) {
    console.error("PROFILE PHOTO UPLOAD ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to upload profile photo" },
      { status: 500 }
    );
  }
}