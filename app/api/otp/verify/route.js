import { NextResponse } from "next/server";

import { getOtpCollections } from "@/lib/otp/database";

import {
  getIndiaDayKey,
  verifyOtpHash,
  generateVerificationToken,
  hashVerificationToken,
} from "@/lib/otp/helpers";

import {
  OTP_CONFIG,
  isValidOtpPurpose,
} from "@/lib/otp/config";

import {
  getClientIp,
  hashClientIp,
  consumeIpRateLimit,
} from "@/lib/otp/ip-security";

export const runtime = "nodejs";

function response(data, status = 200, extraHeaders = {}) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Pragma": "no-cache",
      ...extraHeaders,
    },
  });
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);

    if (!ip) {
      return response(
        {
          success: false,
          message: "Unable to process this request.",
        },
        503
      );
    }

    const {
      otpCollection,
      rateLimitCollection,
      verificationCollection,
      ipRateLimitCollection,
    } = await getOtpCollections();

    // IP verification limits.
    const ipResult = await consumeIpRateLimit({
      collection: ipRateLimitCollection,
      ipHash: hashClientIp(ip),
      action: "verify",
      limits: {
        hour: OTP_CONFIG.IP_LIMITS.VERIFY.HOURLY,
        day: OTP_CONFIG.IP_LIMITS.VERIFY.DAILY,
      },
    });

    if (!ipResult.allowed) {
      return response(
        {
          success: false,
          code: "IP_RATE_LIMIT",
          message: "Too many verification requests. Please try again later.",
          retryAfter: ipResult.retryAfter,
        },
        429,
        { "Retry-After": String(ipResult.retryAfter) }
      );
    }

    const contentLength = Number(
      request.headers.get("content-length") || 0
    );

    if (contentLength > 2048) {
      return response(
        { success: false, message: "Invalid request." },
        413
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return response(
        { success: false, message: "Invalid request body." },
        400
      );
    }

    const mobile = String(body.mobile || "").replace(/\D/g, "");
    const otp = String(body.otp || "").trim();
    const purpose = body.purpose || "login";

    if (!/^\d{10}$/.test(mobile)) {
      return response(
        { success: false, message: "Invalid mobile number." },
        400
      );
    }

    if (!/^\d{6}$/.test(otp)) {
      return response(
        { success: false, message: "Enter a valid 6 digit OTP." },
        400
      );
    }

    if (!isValidOtpPurpose(purpose)) {
      return response(
        { success: false, message: "Invalid OTP purpose." },
        400
      );
    }

    const now = new Date();
    const dayKey = getIndiaDayKey(now);

    // Check mobile daily wrong-attempt limit.
    const limits = await rateLimitCollection.findOne({
      mobile,
      dayKey,
    });

    if (
      (limits?.wrongAttempts || 0) >=
      OTP_CONFIG.MAX_WRONG_ATTEMPTS_PER_DAY
    ) {
      return response(
        {
          success: false,
          code: "DAILY_ATTEMPT_LIMIT",
          message: "Maximum incorrect OTP attempts reached. Try again tomorrow.",
          remainingAttempts: 0,
        },
        429
      );
    }

    // Find an active OTP.
    const otpRecord = await otpCollection.findOne({
      mobile,
      purpose,
      verified: false,
      expiresAt: { $gt: now },
    });

    if (!otpRecord) {
      return response(
        {
          success: false,
          code: "INVALID_OR_EXPIRED",
          message: "Invalid or expired OTP.",
        },
        400
      );
    }

    const isValid = verifyOtpHash({
      mobile,
      purpose,
      otp,
      otpHash: otpRecord.otpHash,
    });

    if (!isValid) {
      const attemptResult = await rateLimitCollection.updateOne(
        {
          mobile,
          dayKey,
          wrongAttempts: {
            $lt: OTP_CONFIG.MAX_WRONG_ATTEMPTS_PER_DAY,
          },
        },
        {
          $inc: { wrongAttempts: 1 },
          $set: { updatedAt: now },
      });

      if (attemptResult.modifiedCount !== 1) {
        return response(
          {
            success: false,
            code: "DAILY_ATTEMPT_LIMIT",
            message: "Maximum incorrect OTP attempts reached.",
            remainingAttempts: 0,
          },
          429
        );
      }

      const updatedLimits = await rateLimitCollection.findOne({
        mobile,
        dayKey,
      });

      const remainingAttempts = Math.max(
        0,
        OTP_CONFIG.MAX_WRONG_ATTEMPTS_PER_DAY -
          updatedLimits.wrongAttempts
      );

      return response(
        {
          success: false,
          code: remainingAttempts === 0
            ? "DAILY_ATTEMPT_LIMIT"
            : "INVALID_OTP",
          message: remainingAttempts === 0
            ? "Maximum incorrect OTP attempts reached. Try again tomorrow."
            : "Incorrect OTP. Please try again.",
          remainingAttempts,
        },
        remainingAttempts === 0 ? 429 : 400
      );
    }

    // Prepare one-time proof.
    const verificationToken = generateVerificationToken();

    const tokenHash = hashVerificationToken(
      verificationToken
    );

    const verificationExpiresAt = new Date(
      now.getTime() + 5 * 60 * 1000
    );

    // Insert proof before consuming the OTP.
    // If insertion fails, the OTP remains usable.
    await verificationCollection.insertOne({
      mobile,
      purpose,
      tokenHash,
      expiresAt: verificationExpiresAt,
      usedAt: null,
      createdAt: now,
    });

    // Atomically consume OTP.
    const consumeResult = await otpCollection.updateOne(
      {
        _id: otpRecord._id,
        mobile,
        purpose,
        otpHash: otpRecord.otpHash,
        verified: false,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          verified: true,
          usedAt: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    if (consumeResult.modifiedCount !== 1) {
      // Another request may have consumed this OTP.
      await verificationCollection.deleteOne({
        tokenHash,
        usedAt: null,
      });

      return response(
        {
          success: false,
          code: "OTP_ALREADY_USED",
          message: "OTP is invalid, expired or already used.",
        },
        400
      );
    }

    // Successful verification resets mobile-level limits.
    // IP-level limits are deliberately NOT reset.
    try {
      await rateLimitCollection.updateOne(
        { mobile, dayKey },
        {
          $set: {
            sendCount: 0,
            wrongAttempts: 0,
            lastSentAt: null,
            updatedAt: new Date(),
          },
          $unset: {
            sendReservationId: "",
          },
        },
        { upsert: true }
      );
    } catch (error) {
      // Verification has already succeeded and OTP is consumed.
      // Do not discard the user's only verification proof.
      console.error(
        "OTP COUNTER RESET ERROR:",
        error.message
      );
    }

    return response({
      success: true,
      message: "Mobile number verified successfully.",
      verificationToken,
      expiresIn: 300,
      mobile,
      purpose,
    });
  } catch (error) {
    console.error("VERIFY OTP ERROR:", error.message);

    return response(
      {
        success: false,
        message: "Unable to verify OTP. Please try again.",
      },
      500
    );
  }
}