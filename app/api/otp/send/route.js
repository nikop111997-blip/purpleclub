import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

import { getOtpCollections } from "@/lib/otp/database";

import {
  generateOtp,
  getIndiaDayKey,
  hashOtp,
} from "@/lib/otp/helpers";

import {
  OTP_CONFIG,
  isValidOtpPurpose,
} from "@/lib/otp/config";

import { sendOtp } from "@/lib/otp/providers";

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
  let rateLimitCollection;
  let reservationId;
  let mobile;
  let dayKey;
  let previousSentAt = null;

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
      rateLimitCollection: limitsCollection,
      ipRateLimitCollection,
    } = await getOtpCollections();

    rateLimitCollection = limitsCollection;

    // IP-based limits.
    const ipResult = await consumeIpRateLimit({
      collection: ipRateLimitCollection,
      ipHash: hashClientIp(ip),
      action: "send",
      limits: {
        hour: OTP_CONFIG.IP_LIMITS.SEND.HOURLY,
        day: OTP_CONFIG.IP_LIMITS.SEND.DAILY,
      },
    });

    if (!ipResult.allowed) {
      return response(
        {
          success: false,
          code: "IP_RATE_LIMIT",
          message: "Too many OTP requests. Please try again later.",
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

    mobile = String(body.mobile || "").replace(/\D/g, "");
    const purpose = body.purpose || "login";

    if (!/^\d{10}$/.test(mobile)) {
      return response(
        {
          success: false,
          message: "Enter a valid 10 digit mobile number.",
        },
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
    dayKey = getIndiaDayKey(now);

    const cooldownBefore = new Date(
      now.getTime() -
      OTP_CONFIG.RESEND_COOLDOWN_SECONDS * 1000
    );

    // Initialize mobile daily limits.
    try {
      await rateLimitCollection.updateOne(
        { mobile, dayKey },
        {
          $setOnInsert: {
            mobile,
            dayKey,
            sendCount: 0,
            wrongAttempts: 0,
            lastSentAt: null,
            cleanupAt: new Date(
              now.getTime() + 35 * 24 * 60 * 60 * 1000
            ),
            createdAt: now,
          },
        },
        { upsert: true }
      );
    } catch (error) {
      if (error.code !== 11000) throw error;
    }

    const existingLimits = await rateLimitCollection.findOne({
      mobile,
      dayKey,
    });

    previousSentAt = existingLimits?.lastSentAt || null;

    reservationId = randomUUID();

    // Reserve send allowance atomically.
    const sendResult = await rateLimitCollection.updateOne(
      {
        mobile,
        dayKey,
        sendCount: {
          $lt: OTP_CONFIG.MAX_RESENDS_PER_DAY + 1,
        },
        $or: [
          { lastSentAt: null },
          { lastSentAt: { $lte: cooldownBefore } },
        ],
      },
      {
        $inc: { sendCount: 1 },
        $set: {
          lastSentAt: now,
          sendReservationId: reservationId,
          updatedAt: now,
        },
      }
    );

    if (sendResult.modifiedCount !== 1) {
      const limits = await rateLimitCollection.findOne({
        mobile,
        dayKey,
      });

      if (
        (limits?.sendCount || 0) >=
        OTP_CONFIG.MAX_RESENDS_PER_DAY + 1
      ) {
        return response(
          {
            success: false,
            code: "DAILY_SEND_LIMIT",
            message: "Daily OTP send limit reached.",
          },
          429
        );
      }

      const retryAfter = limits?.lastSentAt
        ? Math.max(
            1,
            Math.ceil(
              (
                limits.lastSentAt.getTime() +
                OTP_CONFIG.RESEND_COOLDOWN_SECONDS * 1000 -
                now.getTime()
              ) / 1000
            )
          )
        : OTP_CONFIG.RESEND_COOLDOWN_SECONDS;

      return response(
        {
          success: false,
          code: "RESEND_COOLDOWN",
          message: `Please wait ${retryAfter} seconds before requesting another OTP.`,
          retryAfter,
        },
        429,
        { "Retry-After": String(retryAfter) }
      );
    }

    const otp = generateOtp();
    console.log(otp)
    const otpHash = hashOtp({
      mobile,
      purpose,
      otp,
    });

    const expiresAt = new Date(
      now.getTime() +
      OTP_CONFIG.EXPIRY_MINUTES * 60 * 1000
    );

    try {
      // Deliver first. Do not invalidate the previous OTP
      // until the provider confirms successful delivery.
      // await sendOtp({ mobile, otp });

      // Save only the hash.
      await otpCollection.updateOne(
        { mobile, purpose },
        {
          $set: {
            otpHash,
            expiresAt,
            verified: false,
            attemptsUsed: 0,
            createdAt: now,
            updatedAt: now,
          },
          $unset: {
            usedAt: "",
            verificationTokenHash: "",
            verificationExpiresAt: "",
            verificationUsedAt: "",
          },
        },
        { upsert: true }
      );
    } catch (error) {
      // Release this reservation only if it is still ours.
      await rateLimitCollection.updateOne(
        {
          mobile,
          dayKey,
          sendReservationId: reservationId,
        },
        {
          $inc: { sendCount: -1 },
          $set: {
            lastSentAt: previousSentAt,
            updatedAt: new Date(),
          },
          $unset: {
            sendReservationId: "",
          },
        }
      );

      throw error;
    }

    // Remove reservation marker after success.
    await rateLimitCollection.updateOne(
      {
        mobile,
        dayKey,
        sendReservationId: reservationId,
      },
      {
        $unset: { sendReservationId: "" },
      }
    );

    const limits = await rateLimitCollection.findOne({
      mobile,
      dayKey,
    });

    return response({
      success: true,
      message: "OTP sent successfully.",
      expiresIn: OTP_CONFIG.EXPIRY_MINUTES * 60,
      resendAfter: OTP_CONFIG.RESEND_COOLDOWN_SECONDS,
      remainingResends: Math.max(
        0,
        OTP_CONFIG.MAX_RESENDS_PER_DAY -
          ((limits?.sendCount || 1) - 1)
      ),
    });
  } catch (error) {
    console.error("SEND OTP ERROR:", error.message);

    return response(
      {
        success: false,
        message: "Unable to send OTP. Please try again.",
      },
      500
    );
  }
}