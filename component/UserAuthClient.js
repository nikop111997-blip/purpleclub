"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { Check, Loader2, LockKeyhole } from "lucide-react";
import MobileOtpVerification from "./MobileOtpVerification";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const YOUTUBE_ID = "V7EhNKvbjJo";

const INPUT =
  "w-full rounded-lg border border-gray-200 px-4 py-3 outline-none placeholder:text-gray-400 focus:border-[#6b3fa0] focus:ring-2 focus:ring-[#6b3fa0]/20";

const BUTTON = "bg-[#1b0b2e] text-[#d4ff3f] hover:bg-[#6b3fa0]";

export default function UserAuthClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState(
    searchParams.get("mode") === "signup" ? "signup" : "login"
  );
  const [mobile, setMobile] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [checking, setChecking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitState, setSubmitState] = useState("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const queryMode = searchParams.get("mode");
    if (queryMode === "signup" || queryMode === "login") {
      setMode(queryMode);
    }
  }, [searchParams]);

  // Send the OTP only if the number is registered
  async function handleContinue(event) {
    event.preventDefault();
    if (checking) return;
    setError("");

    if (!/^\d{10}$/.test(mobile)) {
      setError("Enter a valid 10 digit mobile number.");
      return;
    }

    setChecking(true);

    try {
      const response = await fetch("/api/auth/user/check-mobile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to check your number.");
      }

      if (!data.registered) {
        setError("This number is not registered with us. Please sign up first.");
        return;
      }

      setOtpStep(true);
    } catch (err) {
      setError(err.message || "Unable to check your number.");
    } finally {
      setChecking(false);
    }
  }

  async function handleOtpVerified(data) {
    if (loading) return;

    setError("");
    setLoading(true);
    setSubmitState("loading");

    try {
      const result = await signIn("user-otp", {
        mobile: data.mobile,
        verificationToken: data.verificationToken,
        redirect: false,
      });

      if (result?.error || !result?.ok) {
        setError("Login failed. Please request a new OTP and try again.");
        setOtpStep(false);
        setLoading(false);
        setSubmitState("idle");
        return;
      }

      setSubmitState("success");
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      console.error("OTP LOGIN ERROR:", err);
      setError("Unable to login. Please try again.");
      setLoading(false);
      setSubmitState("idle");
    }
  }

  return (
    <main
      className={`${display.className} grid min-h-screen content-start bg-white text-[#1b0b2e] lg:grid-cols-2 lg:content-stretch`}
    >
      {/* Left: Background video */}
      <section className="relative isolate m-3 flex min-h-[170px] flex-col justify-between gap-3 overflow-hidden rounded-3xl bg-[#1b0b2e] p-4 lg:sticky lg:top-3 lg:h-[calc(100vh-1.5rem)] lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden [container-type:size] motion-reduce:hidden"
        >
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_ID}&controls=0&disablekb=1&playsinline=1&rel=0`}
            title="Background video"
            allow="autoplay; encrypted-media"
            tabIndex={-1}
            className="absolute left-1/2 top-1/2 h-[max(100cqh,56.25cqw)] w-[max(100cqw,177.78cqh)] -translate-x-1/2 -translate-y-1/2 scale-125 border-0"
          />
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,#6b3fa0_0%,transparent_55%),radial-gradient(circle_at_20%_25%,#d4ff3f_0%,transparent_60%),radial-gradient(circle_at_20%_95%,#a98bd0_0%,transparent_50%)] opacity-70"
        />

        <p className="relative z-10 text-xl font-bold">The Purple Club</p>

        <div className="relative z-10 max-w-md rounded-2xl bg-white/70 p-3 backdrop-blur lg:p-5">
          <p className="text-sm font-medium">You can easily</p>
          <h2 className="mt-1 text-xl font-bold leading-tight lg:text-4xl">
            Move, meditate, fuel and connect every Sunday.
          </h2>
        </div>
      </section>

      {/* Right: Authentication */}
      <section className="flex items-center justify-center px-6 py-4">
        <div className="w-full max-w-md">
          <Image src="/logod.png" alt="Purple Club logo" height={144} width={144} priority />

          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            {mode === "login" ? "Welcome back" : "Start your journey"}
          </h1>

          <p className="mb-4 mt-1 text-sm text-gray-500">
            Your community. Your journey. Your transformation.
          </p>

          {mode === "signup" ? (
            <div className="rounded-xl bg-[#d4ff3f] p-6 text-center">
              <LockKeyhole size={24} className="mx-auto mb-3" />
              <h2 className="text-xl font-bold">Account creation is currently closed</h2>
              <p className="mt-2 text-sm">
                Please ask a Purple member or Ajay Sir to invite you to join the
                Purple community.
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {error && (
                <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {!otpStep ? (
                <form onSubmit={handleContinue} className="grid gap-3">
                  <div>
                    <label htmlFor="mobile" className="mb-1.5 block text-sm font-medium">
                      Mobile number
                    </label>
                    <input
                      id="mobile"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      value={mobile}
                      readOnly={checking}
                      onChange={(e) => {
                        setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
                        setError("");
                      }}
                      placeholder="10 digit mobile number"
                      className={INPUT}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={checking}
                    className={`flex w-full items-center justify-center gap-2 rounded-lg py-3.5 font-bold shadow-xl shadow-[#6b3fa0]/30 transition disabled:opacity-60 ${BUTTON}`}
                  >
                    {checking && <Loader2 size={18} className="animate-spin" />}
                    {checking ? "Checking number..." : "Send OTP to WhatsApp"}
                  </button>
                </form>
              ) : (
                <div className="grid gap-3">
                  <MobileOtpVerification
                    embedded
                    purpose="login"
                    mobile={mobile}
                    lockMobile
                    onVerified={handleOtpVerified}
                    onCancel={() => {
                      setOtpStep(false);
                      setError("");
                    }}
                  />

                  {loading && submitState !== "success" && (
                    <div
                      className="flex items-center justify-center gap-2 text-sm text-[#6b3fa0]"
                      aria-live="polite"
                    >
                      <Loader2 size={17} className="animate-spin" />
                      Signing you in...
                    </div>
                  )}

                  {submitState === "success" && (
                    <div className="flex items-center justify-center gap-2 text-sm font-bold text-green-700">
                      <Check size={17} />
                      Login successful
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <p className="mt-4 text-center text-sm text-gray-500">
            New to Purple Club?{" "}
            <Link href="/signup" className="font-bold text-[#6b3fa0]">
              Sign Up
            </Link>
          </p>

          <p className="mt-2 text-center text-xs text-gray-500">
            By continuing, you agree to{" "}
            <a href="/terms-of-services">
              Purple&apos;s <b>Terms</b>
            </a>{" "}
            &amp;{" "}
            <a href="/terms-of-services">
              <b>Privacy Policy</b>
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}