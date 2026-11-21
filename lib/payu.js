import crypto from "crypto";

const MERCHANT_KEY = process.env.PAYU_MERCHANT_KEY;
const MERCHANT_SECRET = process.env.PAYU_MERCHANT_SECRET;

const IS_PRODUCTION = process.env.PAYU_ENV === "production";

const PAYMENT_URL = IS_PRODUCTION
  ? "https://api.payu.in/v2/payments"
  : "https://apitest.payu.in/v2/payments";

const VERIFY_URL = IS_PRODUCTION
  ? "https://info.payu.in/v3/transaction"
  : "https://test.payu.in/v3/transaction";

function generateAuthorization(body, date) {
  if (!MERCHANT_KEY || !MERCHANT_SECRET) {
    throw new Error("PayU credentials are missing");
  }

  const signature = crypto
    .createHash("sha512")
    .update(`${body}|${date}|${MERCHANT_SECRET}`)
    .digest("hex");

  return `hmac username="${MERCHANT_KEY}", algorithm="sha512", headers="date", signature="${signature}"`;
}

async function payuRequest(url, body, extraHeaders = {}) {
  const date = new Date().toUTCString();
  const rawBody = JSON.stringify(body);

  const authorization = generateAuthorization(rawBody, date);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      date,
      authorization,
      ...extraHeaders,
    },
    body: rawBody,
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("PayU API error:", data);
    throw new Error(data.message || "PayU API failed");
  }

  return data;
}

export async function initiatePayUPayment(payload) {
  return payuRequest(PAYMENT_URL, payload);
}

export async function verifyPayUPayment(txnId) {
  return payuRequest(
    VERIFY_URL,
    { txnId: [txnId] },
    { "Info-Command": "verify_payment" }
  );
}