import { Suspense } from "react";
import SignupPageClient from "./SignupClient";

export default function SignupPage() {
  return (
    <Suspense fallback={<div>Loading signup...</div>}>
      <SignupPageClient />
    </Suspense>
  );
}
