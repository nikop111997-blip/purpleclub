
"use client";

import MobileOtpVerification from "@/component/MobileOtpVerification";
import { useState } from "react";

export default function OtpTestPage() {
  const [verified, setVerified] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      {verified ? (
        <div className="text-center">
          <h1 className="text-2xl font-bold text-green-600">
            Mobile Verified!
          </h1>
          <p className="mt-2 text-gray-500">
            Your mobile number has been verified.
          </p>
        </div>
      ) : (
        <MobileOtpVerification
          purpose="login"
          onVerified={(data) => {
            console.log("Verification successful:", data);
            setVerified(true);
          }}
        />
      )}
    </main>
  );
}
