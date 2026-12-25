
const AISENSY_API_URL =
  "https://backend.aisensy.com/campaign/t1/api/v2";

export async function aisensyProvider({ mobile, otp }) {
  const apiKey = process.env.AISENSY_API_KEY;

  const campaignName =
    process.env.AISENSY_CAMPAIGN_NAME || "purpleclubotp";

  if (!apiKey) {
    throw new Error("AISENSY_API_KEY is not configured");
  }

  if (!/^\d{10}$/.test(mobile)) {
    throw new Error("Invalid mobile number");
  }

  if (!/^\d{6}$/.test(otp)) {
    throw new Error("Invalid OTP");
  }

  const payload = {
    apiKey,
    campaignName,
    destination: `91${mobile}`,
    userName: "PurpleClub Member",

    // OTP displayed in the message body: {{1}}
    templateParams: [otp],

    source: "PurpleClub Website",

    media: {},

    // Same OTP supplied to the Copy Code button.
    buttons: [
      {
        type: "button",
        sub_type: "url",
        index: 0,
        parameters: [
          {
            type: "text",
            text: otp,
          },
        ],
      },
    ],

    carouselCards: [],
    location: {},
    attributes: {},
    paramsFallbackValue: {},
  };

  const response = await fetch(AISENSY_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const result = await response.json().catch(() => ({}));

  if (
    !response.ok ||
    result.success === false ||
    result.status === "error"
  ) {
    console.error("AiSensy API error:", {
      status: response.status,
      message: result.message,
      errorCode: result.errorCode,
      aisTraceId: result.aisTraceId,
    });

    throw new Error(
      result.message ||
      result.errorMessage ||
      "AiSensy WhatsApp delivery failed"
    );
  }

  console.log("AiSensy OTP accepted:", {
    campaignName,
    destination: `91${mobile}`,
    status: response.status,
  });

  return {
    success: true,
    provider: "aisensy",
    response: result,
  };
}
