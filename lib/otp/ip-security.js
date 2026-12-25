import { createHmac } from "crypto";
import { isIP } from "net";

function getSecret() {
  const secret = process.env.OTP_HASH_SECRET;

  if (!secret) {
    throw new Error("OTP_HASH_SECRET is not configured");
  }

  return secret;
}

export function getClientIp(request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    const ip = forwardedFor.split(",")[0].trim();

    if (isIP(ip)) {
      return ip.toLowerCase();
    }
  }

  // Local development only.
  if (process.env.NODE_ENV !== "production") {
    return "127.0.0.1";
  }

  // Fail closed in production if Vercel IP information is missing.
  return null;
}

export function hashClientIp(ip) {
  return createHmac("sha256", getSecret())
    .update(`otp-ip:${ip}`)
    .digest("hex");
}

function getWindows(now) {
  const hourKey = now.toISOString().slice(0, 13);
  const dayKey = now.toISOString().slice(0, 10);

  const nextHour = new Date(now);
  nextHour.setUTCHours(nextHour.getUTCHours() + 1, 0, 0, 0);

  const nextDay = new Date(now);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  nextDay.setUTCHours(0, 0, 0, 0);

  return [
    {
      name: "hour",
      windowKey: hourKey,
      limitType: "hour",
      expiresAt: nextHour,
    },
    {
      name: "day",
      windowKey: dayKey,
      limitType: "day",
      expiresAt: nextDay,
    },
  ];
}

export async function consumeIpRateLimit({
  collection,
  ipHash,
  action,
  limits,
}) {
  const now = new Date();

  const windows = getWindows(now);

  for (const window of windows) {
    const limit = limits[window.name];

    const key = [
      ipHash,
      action,
      window.limitType,
      window.windowKey,
    ].join(":");

    const cleanupAt = new Date(
      window.expiresAt.getTime() + 2 * 24 * 60 * 60 * 1000
    );

    // Initialize the window safely.
    try {
      await collection.updateOne(
        { key },
        {
          $setOnInsert: {
            key,
            ipHash,
            action,
            count: 0,
            createdAt: now,
            cleanupAt,
          },
        },
        { upsert: true }
      );
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }
    }

    // Atomic increment.
    const result = await collection.updateOne(
      {
        key,
        count: { $lt: limit },
      },
      {
        $inc: { count: 1 },
        $set: { updatedAt: now },
      }
    );

    if (result.modifiedCount !== 1) {
      const retryAfter = Math.max(
        1,
        Math.ceil(
          (window.expiresAt.getTime() - now.getTime()) / 1000
        )
      );

      return {
        allowed: false,
        retryAfter,
        window: window.name,
      };
    }
  }

  return {
    allowed: true,
  };
}