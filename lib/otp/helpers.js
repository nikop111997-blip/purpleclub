
import {
  createHmac,
  randomInt,
  timingSafeEqual,
  createHash, randomBytes
} from "crypto";

export function generateOtp() {
  return randomInt(100000, 1000000).toString();
}

export function hashOtp({ mobile, purpose, otp }) {
  const secret = process.env.OTP_HASH_SECRET;

  if (!secret) {
    throw new Error("OTP_HASH_SECRET is not configured");
  }

  return createHmac("sha256", secret)
    .update(`${mobile}:${purpose}:${otp}`)
    .digest("hex");
}

export function verifyOtpHash({
  mobile,
  purpose,
  otp,
  otpHash,
}) {
  const inputHash = hashOtp({
    mobile,
    purpose,
    otp,
  });

  const inputBuffer = Buffer.from(inputHash, "hex");
  const storedBuffer = Buffer.from(otpHash, "hex");

  if (inputBuffer.length !== storedBuffer.length) {
    return false;
  }

  return timingSafeEqual(inputBuffer, storedBuffer);
}

// Generate date key using Indian Standard Time
export function getIndiaDayKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

export function generateVerificationToken() {
  return randomBytes(32).toString("hex");
}

export function hashVerificationToken(token) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}
