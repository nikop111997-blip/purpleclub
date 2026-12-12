
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { put } from "@vercel/blob";

import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const session = await auth();

    if (!session?.user?.memberId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const memberId = session.user.memberId;

    if (!ObjectId.isValid(memberId)) {
      return NextResponse.json(
        { success: false, message: "Invalid user session" },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, message: "Image is required" },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, message: "Invalid image format" },
        { status: 400 }
      );
    }

    if (file.type !== "image/jpeg") {
      return NextResponse.json(
        { success: false, message: "Please upload a compressed JPEG image" },
        { status: 400 }
      );
    }

    if (file.size > 500 * 1024) {
      return NextResponse.json(
        { success: false, message: "Image must be under 500 KB" },
        { status: 400 }
      );
    }

    const db = await getDB();
    const users = db.collection("members");

    const user = await users.findOne({
      _id: new ObjectId(memberId),
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Member not found" },
        { status: 404 }
      );
    }

    const blob = await put(
      `profile-photos/${memberId}-${Date.now()}.jpg`,
      file,
      {
        access: "public",
        contentType: "image/jpeg",
        addRandomSuffix: true,
      }
    );

    await users.updateOne(
      { _id: new ObjectId(memberId) },
      {
        $set: {
          image: blob.url,
          "profile.photo": blob.url,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      success: true,
      message: "Profile photo updated successfully",
      image: blob.url,
    });
  } catch (error) {
    console.error("PROFILE PHOTO UPLOAD ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to upload profile photo",
      },
      { status: 500 }
    ); 
  }
}
