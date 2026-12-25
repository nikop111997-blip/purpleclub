
export async function mockProvider({ mobile, otp }) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Mock OTP provider is disabled in production");
  }

  console.log("--------------------------------");
  console.log("MOCK OTP DELIVERY");
  console.log("Mobile:", mobile);
  console.log("OTP:", otp);
  console.log("--------------------------------");

  return {
    success: true,
    provider: "mock",
  };
}
