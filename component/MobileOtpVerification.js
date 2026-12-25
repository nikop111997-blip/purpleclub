"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

const OTP_LENGTH = 6;
const ERROR_HOLD_MS = 1800;
const SUCCESS_HOLD_MS = 1400;
const MIN_VERIFY_MS = 600; // stops a fast response from cutting the wave short
const LEAVE_MS = 500; // result box leaves while the digit boxes spread back

// Opens and closes its height smoothly, so the boxes below never jump
function Notice({ message, role, tone }) {
  const last = useRef(message);
  if (message) last.current = message;

  return (
    <div
      role={role}
      className="otp-notice"
      style={{
        display: "grid",
        gridTemplateRows: message ? "1fr" : "0fr",
        opacity: message ? 1 : 0,
        visibility: message ? "visible" : "hidden",
        transition: "grid-template-rows .3s ease, opacity .25s ease, visibility .3s",
      }}
    >
      <div className="min-h-0 overflow-hidden">
        <div className={`mb-4 rounded-xl p-3 text-center text-sm ${tone}`}>
          {message || last.current}
        </div>
      </div>
    </div>
  );
}

export default function MobileOtpVerification({
  purpose = "login",
  mobile: initialMobile = "",
  lockMobile = false,
  onVerified,
  onCancel,
  embedded = false, // sends the OTP on open and drops the card chrome
}) {
  const [mobile, setMobile] = useState(initialMobile);
  const [step, setStep] = useState(embedded ? "otp" : "mobile");
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(""));
  const [status, setStatus] = useState("idle"); // idle | verifying | error | resetting | success
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [remainingResends, setRemainingResends] = useState(3);
  const [remainingAttempts, setRemainingAttempts] = useState(3);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const inputs = useRef([]);
  const autoSent = useRef(false);
  // Always holds the latest digits, even before React re-renders
  const digitsRef = useRef(digits);
  const otp = digits.join("");
  const resultTimer = useRef(null);

  const busy = status !== "idle";
  const merged = status === "error" || status === "success";
  const leaving = status === "resetting";

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Sync externally supplied mobile number
  useEffect(() => {
    setMobile(initialMobile);
  }, [initialMobile]);

  // Clear pending animation timer on unmount
  useEffect(() => () => clearTimeout(resultTimer.current), []);

  // Send once on open (the ref stops a double send in React Strict Mode)
  useEffect(() => {
    if (!embedded || autoSent.current) return;
    autoSent.current = true;
    sendOtp();
  }, []);

  // Wave while verifying, then ease each box down from wherever it is
  useEffect(() => {
    if (status !== "verifying") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const boxes = inputs.current.filter(Boolean);
    const waves = boxes.map((box, i) =>
      box.animate(
        [
          { translate: "0 0", easing: "ease-in-out" },
          { translate: "0 -6px", easing: "ease-in-out" },
          { translate: "0 0" },
        ],
        { duration: 900, delay: i * 80, iterations: Infinity }
      )
    );

    return () => {
      boxes.forEach((box, i) => {
        const current = getComputedStyle(box).translate;
        waves[i].cancel();
        box.animate(
          [{ translate: current === "none" ? "0 0" : current }, { translate: "0 0" }],
          { duration: 250, easing: "ease-out" }
        );
      });
    };
  }, [status]);

  // Focus the first box when the OTP step opens or resets after an error
  useEffect(() => {
    if (step === "otp" && status === "idle" && !loading) {
      inputs.current[0]?.focus();
    }
  }, [step, status, loading]);

  async function sendOtp() {
    setError("");
    setSuccess("");

    if (!/^\d{10}$/.test(mobile)) {
      setError("Enter a valid 10 digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, purpose }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.retryAfter) setCountdown(data.retryAfter);
        if (data.code === "DAILY_SEND_LIMIT") setRemainingResends(0);
        throw new Error(data.message || "Unable to send OTP.");
      }

      setRemainingResends(data.remainingResends ?? 0);
      setCountdown(data.resendAfter ?? 60);
      setStep("otp");
      clearDigits();
      setSuccess("OTP sent successfully.");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(code) {
    if (busy || loading) return;

    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(code)) {
      setError("Enter the complete 6 digit OTP.");
      return;
    }

    setStatus("verifying");

    const startedAt = Date.now();
    const settle = () =>
      new Promise((resolve) =>
        setTimeout(resolve, Math.max(0, MIN_VERIFY_MS - (Date.now() - startedAt)))
      );

    try {
      const response = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, otp: code, purpose }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (typeof data.remainingAttempts === "number") {
          setRemainingAttempts(data.remainingAttempts);
        }
        throw new Error(data.message || "OTP verification failed.");
      }

      await settle();
      setStatus("success");

      // Let the tick animation finish before the parent takes over.
      resultTimer.current = setTimeout(() => {
        onVerified?.({
          mobile: data.mobile,
          purpose: data.purpose,
          verificationToken: data.verificationToken,
          expiresIn: data.expiresIn,
        });
      }, SUCCESS_HOLD_MS);
    } catch (err) {
      await settle();
      setError(err.message || "Unable to verify OTP.");
      setStatus("error");

      resultTimer.current = setTimeout(() => {
        clearDigits();
        setStatus("resetting");
        resultTimer.current = setTimeout(() => setStatus("idle"), LEAVE_MS);
      }, ERROR_HOLD_MS);
    }
  }

  function focusBox(index) {
    const box = inputs.current[Math.max(0, Math.min(index, OTP_LENGTH - 1))];
    box?.focus();
    box?.select();
  }

  function updateDigits(next) {
    digitsRef.current = next;
    setDigits(next);
  }

  function clearDigits() {
    updateDigits(Array(OTP_LENGTH).fill(""));
  }

  // Writes one digit per box, starting at the targeted box
  function fillFrom(index, text) {
    const start = text.length >= OTP_LENGTH ? 0 : index;
    const next = [...digitsRef.current];
    const chars = text.slice(0, OTP_LENGTH - start).split("");
    chars.forEach((char, offset) => {
      next[start + offset] = char;
    });

    updateDigits(next);
    setError("");
    focusBox(start + chars.length);

    if (next.every(Boolean)) verifyOtp(next.join(""));
  }

  function clearBox(index) {
    const next = [...digitsRef.current];
    next[index] = "";
    updateDigits(next);
  }

  // Handles mobile keyboards and SMS autofill
  function handleChange(index, value) {
    if (busy) return;
    let text = value.replace(/\D/g, "");
    if (!text) return clearBox(index);

    // The box already had a digit: keep only the newly typed one
    const old = digitsRef.current[index];
    if (old && text.length === 2) text = text.replace(old, "");

    fillFrom(index, text);
  }

  function handleKeyDown(index, e) {
    if (busy || e.ctrlKey || e.metaKey || e.altKey) return;

    if (/^\d$/.test(e.key)) {
      // Write it ourselves so the input can never hold two digits
      e.preventDefault();
      fillFrom(index, e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      if (digitsRef.current[index]) {
        clearBox(index);
      } else if (index > 0) {
        clearBox(index - 1);
        focusBox(index - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusBox(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusBox(index + 1);
    }
  }

  function handlePaste(index, e) {
    e.preventDefault();
    if (busy) return;
    const text = e.clipboardData.getData("text").replace(/\D/g, "");
    if (text) fillFrom(index, text);
  }

  function changeMobile() {
    setStep("mobile");
    clearDigits();
    setError("");
    setSuccess("");
    setCountdown(0);
    setRemainingAttempts(3);
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-gray-900 outline-none transition focus:border-[#6b3fa0] focus:ring-2 focus:ring-[#6b3fa0]/15 disabled:bg-gray-100";

  return (
    <div className={embedded ? "w-full" : "w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"}>
      <style>{`
        .otp-box {
          transition: transform .5s cubic-bezier(.65,0,.35,1), opacity .3s ease,
            border-color .2s, background-color .2s, box-shadow .2s;
        }
        .otp-merged .otp-box {
          transform: translateX(calc(var(--offset) * (100% + 8px))) scale(.9);
          opacity: 0;
          transition: transform .5s cubic-bezier(.65,0,.35,1), opacity .2s ease .28s;
        }
        .otp-pop { animation: otp-pop .5s cubic-bezier(.34,1.45,.64,1) .34s both; }
        .otp-leave { animation: otp-leave .3s ease-in both; }
        .otp-shake { animation: otp-shake .55s ease-in-out .8s; }
        .otp-ring { animation: otp-ring .8s ease-out .65s both; }
        .otp-draw {
          stroke-dasharray: 1;
          stroke-dashoffset: 1;
          animation: otp-draw .4s cubic-bezier(.65,0,.35,1) .6s forwards;
        }
        .otp-draw-late { animation-delay: .8s; }
        @keyframes otp-pop { from { transform: scale(.5); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes otp-leave { from { transform: scale(1); opacity: 1; } to { transform: scale(.5); opacity: 0; } }
        @keyframes otp-shake {
          20% { transform: translateX(-8px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(2px); }
        }
        @keyframes otp-ring { from { transform: scale(1); opacity: .7; } to { transform: scale(1.7); opacity: 0; } }
        @keyframes otp-draw { to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) {
          .otp-box, .otp-pop, .otp-leave, .otp-shake, .otp-ring, .otp-draw {
            animation-duration: 1ms !important;
            animation-delay: 0s !important;
            transition: none !important;
          }
          .otp-notice { transition: none !important; }
          .otp-verifying .otp-box { opacity: .6; }
        }
      `}</style>

      {embedded ? (
        <p aria-live="polite" className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
          <span>
            {loading ? "Sending code to " : "Code for "}
            <b className="text-[#1b0b2e]">+91 {mobile}</b>
          </span>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={status === "verifying" || status === "success"}
              className="font-bold text-[#6b3fa0] disabled:text-gray-400"
            >
              Change number
            </button>
          )}
        </p>
      ) : (
        <>
          {/* Header */}
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#f3ecfa] text-[#6b3fa0]">
              {step === "mobile" ? <Smartphone size={27} /> : <ShieldCheck size={27} />}
            </div>

            <h2 className="text-2xl font-bold text-[#1b0b2e]">
              {step === "mobile" ? "Verify your mobile" : "Enter verification code"}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {step === "mobile"
                ? "Enter your mobile number to receive a verification code."
                : `We sent a 6-digit OTP to +91 ${mobile}`}
            </p>
          </div>
        </>
      )}

      <Notice role="alert" message={error} tone="bg-red-50 text-red-700" />
      {!embedded && <Notice role="status" message={success} tone="bg-green-50 text-green-700" />}

      {/* Mobile input */}
      {step === "mobile" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendOtp();
          }}
          className="grid gap-4"
        >
          <div>
            <label htmlFor="otp-mobile" className="mb-2 block text-sm font-semibold text-gray-700">
              Mobile number
            </label>

            <div className="flex">
              <span className="flex items-center rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 px-4 text-sm text-gray-600">
                +91
              </span>

              <input
                id="otp-mobile"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                value={mobile}
                disabled={lockMobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="10 digit mobile number"
                className={`${inputClass} rounded-l-none`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1b0b2e] py-3.5 font-bold text-[#d4ff3f] transition hover:bg-[#6b3fa0] disabled:opacity-60"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <MessageCircle size={18} />}
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>
        </form>
      )}

      {/* OTP input */}
      {step === "otp" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            verifyOtp(otp);
          }}
          className="grid gap-3"
        >
          <div>
            <div
              role="group"
              aria-label="6-digit verification code"
              className={`relative grid h-12 grid-cols-6 items-center gap-2 ${
                merged ? "otp-merged" : ""
              } ${status === "verifying" ? "otp-verifying" : ""}`}
            >
              {Array.from({ length: OTP_LENGTH }, (_, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  aria-label={`Digit ${i + 1}`}
                  maxLength={OTP_LENGTH}
                  value={digits[i]}
                  readOnly={busy}
                  tabIndex={merged ? -1 : 0}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  onPaste={(e) => handlePaste(i, e)}
                  style={{ "--offset": 2.5 - i }}
                  className={`otp-box h-11 w-full min-w-0 rounded-lg border-2 text-center text-xl font-bold text-[#1b0b2e] outline-none focus:border-[#6b3fa0] focus:ring-4 focus:ring-[#6b3fa0]/15 ${
                    digits[i] ? "border-[#6b3fa0] bg-[#f3ecfa]" : "border-gray-200 bg-white"
                  }`}
                />
              ))}

              {/* Merged result box (stays mounted while it animates out) */}
              {(merged || leaving) && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className={status === "success" ? "" : "otp-shake"}>
                    <div className={`relative h-12 w-12 ${leaving ? "otp-leave" : "otp-pop"}`}>
                      <span
                        className={`otp-ring absolute inset-0 rounded-xl border-2 ${
                          status === "success" ? "border-green-500" : "border-red-500"
                        }`}
                      />
                      <div
                        className={`flex h-full w-full items-center justify-center rounded-xl shadow-lg ${
                          status === "success"
                            ? "bg-green-500 shadow-green-500/30"
                            : "bg-red-500 shadow-red-500/30"
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-7 w-7"
                          fill="none"
                          stroke="white"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          {status === "success" ? (
                            <path className="otp-draw" pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" />
                          ) : (
                            <>
                              <path className="otp-draw" pathLength="1" d="M7 7l10 10" />
                              <path className="otp-draw otp-draw-late" pathLength="1" d="M17 7L7 17" />
                            </>
                          )}
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <p aria-live="polite" className="mt-3 text-center text-xs text-gray-500">
              {status === "success"
                ? "Mobile number verified"
                : `${remainingAttempts} incorrect attempts remaining today.`}
            </p>
          </div>

          {!embedded && (
            <button
              type="submit"
              disabled={busy || loading || otp.length !== OTP_LENGTH}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1b0b2e] py-3.5 font-bold text-[#d4ff3f] transition hover:bg-[#6b3fa0] disabled:opacity-60"
            >
              {status === "verifying" ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <CheckCircle2 size={18} />
              )}
              {status === "verifying"
                ? "Verifying..."
                : status === "success"
                  ? "Verified"
                  : "Verify OTP"}
            </button>
          )}

          <div className="flex items-center justify-between text-sm">
            {embedded ? (
              <span className="text-xs text-gray-500">{remainingResends} resends left today</span>
            ) : lockMobile ? (
              <span />
            ) : (
              <button
                type="button"
                onClick={changeMobile}
                disabled={busy || loading}
                className="inline-flex items-center gap-1 font-medium text-[#6b3fa0] disabled:text-gray-400"
              >
                <ArrowLeft size={14} />
                Change number
              </button>
            )}

            <button
              type="button"
              disabled={busy || loading || countdown > 0 || remainingResends <= 0}
              onClick={sendOtp}
              className="font-semibold text-[#6b3fa0] disabled:text-gray-400"
            >
              {countdown > 0
                ? `Resend in ${countdown}s`
                : remainingResends <= 0
                  ? "Daily limit reached"
                  : "Resend OTP"}
            </button>
          </div>

          {!embedded && (
            <p className="text-center text-xs text-gray-400">
              {remainingResends} resends remaining today.
            </p>
          )}
        </form>
      )}

      {onCancel && !embedded && (
        <button
          type="button"
          onClick={onCancel}
          disabled={status === "verifying" || status === "success"}
          className="mt-5 w-full text-center text-sm text-gray-500 hover:text-gray-800 disabled:opacity-40"
        >
          Cancel
        </button>
      )}
    </div>
  );
}