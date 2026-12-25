export const OTP_CONFIG = {
  LENGTH: 6,
  EXPIRY_MINUTES: 5,
  RESEND_COOLDOWN_SECONDS: 60,
  MAX_RESENDS_PER_DAY: 3,
  MAX_WRONG_ATTEMPTS_PER_DAY: 3,
  TIMEZONE: "Asia/Kolkata",

  IP_LIMITS: {
    SEND: {
      HOURLY: 10,
      DAILY: 30,
    },
    VERIFY: {
      HOURLY: 20,
      DAILY: 50,
    },
  },

  COLLECTIONS: {
    OTP: "mobile_otps",
    RATE_LIMITS: "otp_rate_limits",
    VERIFICATIONS: "otp_verifications",
    IP_RATE_LIMITS: "otp_ip_rate_limits",
  },
};

export const OTP_PURPOSES = [
  "login",
  "registration",
  "mobile_verification",
  "mobile_change",
  "password_reset",
];

export function isValidOtpPurpose(purpose) {
  return OTP_PURPOSES.includes(purpose);
}