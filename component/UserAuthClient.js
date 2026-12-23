"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { Bricolage_Grotesque } from "next/font/google";
import { Check, Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import Link from "next/link";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

const YOUTUBE_ID = "V7EhNKvbjJo";

const INPUT =
  "w-full rounded-lg border border-gray-200 px-4 py-3 outline-none placeholder:text-gray-400 focus:border-[#6b3fa0] focus:ring-2 focus:ring-[#6b3fa0]/20";

const BUTTON = {
  idle: "bg-[#1b0b2e] text-[#d4ff3f] hover:bg-[#6b3fa0]",
  loading: "bg-[#6b3fa0] text-white",
  success: "bg-[#d4ff3f] text-[#1b0b2e]",
};

export default function UserAuthClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState(
    searchParams.get("mode") === "signup" ? "signup" : "login"
  );
  const [form, setForm] = useState({ mobile: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitState, setSubmitState] = useState("idle");
  const [error, setError] = useState("");

  /* Keep UI synced with /auth?mode=login | signup */
  useEffect(() => {
    const queryMode = searchParams.get("mode");
    if (queryMode === "signup" || queryMode === "login") setMode(queryMode);
  }, [searchParams]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    router.replace(`/auth?mode=${nextMode}`, { scroll: false });
    setError("");
    setSubmitState("idle");
  }

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setSubmitState("idle");

    if (!/^\d{10}$/.test(form.mobile)) {
      setError("Enter a valid 10 digit mobile number");
      return;
    }

    if (!form.password) {
      setError("Enter your password");
      return;
    }

    setLoading(true);
    setSubmitState("loading");

    try {
      const result = await signIn("user-credentials", {
        mobile: form.mobile,
        password: form.password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid mobile number or password");
        setLoading(false);
        setSubmitState("idle");
        return;
      }

      setLoading(false);
      setSubmitState("success");

      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 700);
    } catch (err) {
      console.error("LOGIN ERROR:", err);
      setError("Unable to login. Please try again.");
      setLoading(false);
      setSubmitState("idle");
    }
  }

  return (
    <main className={`${display.className} grid min-h-screen bg-white text-[#1b0b2e] lg:grid-cols-2`}>
      {/* Left: video, gradient overlay, content */}
      <section className="relative isolate m-3 flex min-h-[260px] flex-col justify-between overflow-hidden rounded-3xl bg-[#1b0b2e] p-6 lg:sticky lg:top-3 lg:h-[calc(100vh-1.5rem)] lg:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [container-type:size] motion-reduce:hidden">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_ID}&controls=0&disablekb=1&playsinline=1&rel=0`}
            title="Background video"
            allow="autoplay; encrypted-media"
            tabIndex={-1}
            className="absolute left-1/2 top-1/2 h-[max(100cqh,56.25cqw)] w-[max(100cqw,177.78cqh)] -translate-x-1/2 -translate-y-1/2 scale-125 border-0"
          />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,#6b3fa0_0%,transparent_55%),radial-gradient(circle_at_20%_25%,#d4ff3f_0%,transparent_60%),radial-gradient(circle_at_20%_95%,#a98bd0_0%,transparent_50%)] opacity-70" />

        <p className="relative z-10 text-xl font-bold">The Purple Club</p>
        <div className="relative z-10 max-w-md rounded-2xl bg-white/70 p-5 backdrop-blur">
          <p className="text-sm font-medium">You can easily</p>
          <h2 className="mt-2 text-3xl font-bold leading-tight lg:text-4xl">
            Move, meditate, fuel and connect every Sunday.
          </h2>
        </div>
      </section>

      {/* Right: form */}
      <section className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <Image src="/logod.png" alt="purple club logo" height={120} width={120} />
          <h1 className="mt-4 text-4xl font-bold tracking-tight">
            {mode === "login" ? "Welcome back" : "Start your journey"}
          </h1>
          <p className="mb-6 mt-2 text-sm text-gray-500">
            Your community. Your journey. Your transformation.
          </p>


          {mode === "signup" ? (
            <div className="rounded-xl bg-[#d4ff3f] p-6 text-center">
              <LockKeyhole size={24} className="mx-auto mb-3" />
              <h2 className="text-xl font-bold">Account creation is currently closed</h2>
              <p className="mt-2 text-sm">
                Please ask a Purple member or Ajay Sir to invite you to join the Purple community.
              </p>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="grid gap-4">
              {error && (
                <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="mobile" className="mb-1.5 block text-sm font-medium">Mobile number</label>
                <input
                  id="mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  value={form.mobile}
                  onChange={(e) => updateField("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="10 digit mobile number"
                  className={INPUT}
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    placeholder="Enter your password"
                    className={`${INPUT} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <button type="button" className="mt-2 text-xs font-bold text-[#6b3fa0]">
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading || submitState === "success"}
                aria-live="polite"
                className={`flex w-full items-center justify-center gap-2 rounded-lg py-3.5 font-bold shadow-xl shadow-[#6b3fa0]/30 transition disabled:cursor-not-allowed ${BUTTON[submitState]}`}
              >
                {submitState === "loading" && <Loader2 size={18} className="animate-spin" />}
                {submitState === "success" && <Check size={18} />}
                {submitState === "idle" ? "Login" : submitState === "loading" ? "Logging in..." : "Success!"}
              </button>
            </form>
          )}
 <p className="mt-6 text-center text-sm text-gray-500">
            New to Purple Club?{" "}
            <Link href="/signup" className="font-bold text-[#6b3fa0]">
              Sign Up
            </Link>
          </p>
          <p className="mt-6 text-center text-xs text-gray-500">
            By continuing, you agree to <a href="/terms-of-services"> Purple&apos;s <b>Terms</b></a> &amp; <a href="/terms-of-services"><b>Privacy Policy</b></a>
          </p>
        </div>
      </section>
    </main>
  );
}