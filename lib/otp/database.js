
import { getDB } from "../db";
import { OTP_CONFIG } from "./config";

let indexesPromise = null;

export async function getOtpCollections() {
  const db = await getDB();

  const otpCollection = db.collection(
    OTP_CONFIG.COLLECTIONS.OTP
  );

  const rateLimitCollection = db.collection(
    OTP_CONFIG.COLLECTIONS.RATE_LIMITS
  );

  const verificationCollection = db.collection(
    OTP_CONFIG.COLLECTIONS.VERIFICATIONS
  );

  const ipRateLimitCollection = db.collection(
    OTP_CONFIG.COLLECTIONS.IP_RATE_LIMITS
  );

  if (!indexesPromise) {
    indexesPromise = Promise.all([
      otpCollection.createIndex(
        { mobile: 1, purpose: 1 },
        { unique: true, name: "mobile_purpose_unique" }
      ),

      otpCollection.createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0, name: "otp_expiry_ttl" }
      ),

      rateLimitCollection.createIndex(
        { mobile: 1, dayKey: 1 },
        { unique: true, name: "mobile_daily_limit_unique" }
      ),

      rateLimitCollection.createIndex(
        { cleanupAt: 1 },
        { expireAfterSeconds: 0, name: "rate_limit_cleanup_ttl" }
      ),

      verificationCollection.createIndex(
        { tokenHash: 1 },
        { unique: true, name: "verification_token_unique" }
      ),

      verificationCollection.createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0, name: "verification_expiry_ttl" }
      ),

      ipRateLimitCollection.createIndex(
        { key: 1 },
        { unique: true, name: "ip_rate_limit_key_unique" }
      ),

      ipRateLimitCollection.createIndex(
        { cleanupAt: 1 },
        { expireAfterSeconds: 0, name: "ip_rate_limit_cleanup_ttl" }
      ),
    ]).catch((error) => {
      indexesPromise = null;
      throw error;
    });
  }

  await indexesPromise;

  return {
    otpCollection,
    rateLimitCollection,
    verificationCollection,
    ipRateLimitCollection,
  };
}