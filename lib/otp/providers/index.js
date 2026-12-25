
import { mockProvider } from "./mock";
import { aisensyProvider } from "./aisensy";

export async function sendOtp({ mobile, otp }) {
  const provider = process.env.OTP_PROVIDER || "mock";

  switch (provider.toLowerCase()) {
    case "mock":
      return mockProvider({ mobile, otp });

    case "aisensy":
      return aisensyProvider({ mobile, otp });

    default:
      throw new Error(`Unsupported OTP provider: ${provider}`);
  }
}
