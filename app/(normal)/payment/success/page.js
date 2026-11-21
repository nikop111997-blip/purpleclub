"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, Loader2, RotateCw, X, Clock } from "lucide-react";

const CONFETTI_COLORS = [
  "#ccff00",
  "#ffffff",
  "#291044",
  "#ff6bd6",
  "#ffb020",
  "#7cf5ff",
];

function Confetti() {
  // Generated on the client only, so there is no hydration mismatch
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    setPieces(
      Array.from({ length: 70 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.2,
        duration: 2.8 + Math.random() * 2.4,
        size: 8 + Math.random() * 10,
        drift: (Math.random() - 0.5) * 220,
        spin: 360 + Math.random() * 720,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        shape: i % 3, // 0 square, 1 circle, 2 strip
      }))
    );
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden motion-reduce:hidden"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.shape === 2 ? p.size * 0.45 : p.size,
            height: p.shape === 2 ? p.size * 1.6 : p.size,
            backgroundColor: p.color,
            borderRadius: p.shape === 1 ? "9999px" : "2px",
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            "--drift": `${p.drift}px`,
            "--spin": `${p.spin}deg`,
          }}
        />
      ))}
    </div>
  );
}

function PaymentStatus() {
  const searchParams = useSearchParams();
  const txnId = searchParams.get("txnId");

  const [status, setStatus] = useState("verifying");

  useEffect(() => {
    if (!txnId) {
      setStatus("invalid");
      return;
    }

    let active = true;

    async function verifyPayment() {
      try {
        const response = await fetch("/api/payment/verify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ txnId }),
        });

        const data = await response.json();

        if (!active) return;

        if (data.status === "success") {
          setStatus("success");
        } else if (data.status === "pending") {
          setStatus("pending");
        } else {
          setStatus("failed");
        }
      } catch (error) {
        if (active) setStatus("pending");
      }
    }

    verifyPayment();

    return () => {
      active = false;
    };
  }, [txnId]);

  const isSuccess = status === "success";

  const cardBg = useMemo(
    () => (isSuccess ? "bg-[#ccff00]" : "bg-white"),
    [isSuccess]
  );

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#6b3fa0] p-5 font-sans">
      {/* Keyframes */}
      <style>{`
        .confetti-piece {
          position: absolute;
          top: -24px;
          opacity: 0;
          animation-name: confetti-fall;
          animation-timing-function: cubic-bezier(0.25, 0.6, 0.4, 1);
          animation-fill-mode: forwards;
        }
        @keyframes confetti-fall {
          0%   { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 1; }
          85%  { opacity: 1; }
          100% { transform: translate3d(var(--drift), 108vh, 0) rotate(var(--spin)); opacity: 0; }
        }
        @keyframes pop-in {
          0%   { transform: scale(0.6) rotate(-8deg); opacity: 0; }
          70%  { transform: scale(1.06) rotate(-1deg); opacity: 1; }
          100% { transform: scale(1) rotate(-2deg); opacity: 1; }
        }
        @keyframes badge-wiggle {
          0%, 100% { transform: rotate(8deg); }
          50%      { transform: rotate(-4deg) scale(1.06); }
        }
        @keyframes check-bounce {
          0%   { transform: scale(0); }
          60%  { transform: scale(1.25); }
          100% { transform: scale(1); }
        }
        .card-pop { animation: pop-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .badge-wiggle { animation: badge-wiggle 1.8s ease-in-out infinite; }
        .check-bounce { animation: check-bounce 0.7s 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .card-pop, .badge-wiggle, .check-bounce { animation: none; }
        }
      `}</style>

      {/* Background doodles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 top-10 h-48 w-48 rounded-full border-[14px] border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rotate-12 rounded-[40px] bg-[#ccff00]/10"
      />

      {isSuccess && <Confetti />}

      <div className="relative z-10 w-full max-w-md">
        {/* Sticker badge */}
        {isSuccess && (
          <div className="badge-wiggle absolute -right-2 -top-5 z-20 rounded-full border-[3px] border-[#291044] bg-[#ff6bd6] px-4 py-1.5 text-xs font-black uppercase tracking-wider text-[#291044] shadow-[3px_3px_0_#291044] sm:-right-6">
            You&apos;re in!
          </div>
        )}

        <div
          className={`card-pop relative rounded-[28px] border-[4px] border-[#291044] p-7 text-center text-[#291044] shadow-[8px_8px_0_#291044] sm:p-9 ${cardBg}`}
        >
          {/* VERIFYING */}
          {status === "verifying" && (
            <div className="py-6">
              <Loader2
                size={44}
                className="mx-auto animate-spin text-[#6b3fa0]"
              />
              <h1 className="mt-5 text-2xl font-black tracking-tight">
                Verifying Payment...
              </h1>
              <p className="mt-2 text-sm font-medium text-[#291044]/70">
                Hang tight, this only takes a moment.
              </p>
            </div>
          )}

          {/* SUCCESS */}
          {status === "success" && (
            <>
              <div className="check-bounce mx-auto flex h-24 w-24 items-center justify-center rounded-full border-[4px] border-[#291044] bg-[#6b3fa0] text-[#ccff00] shadow-[4px_4px_0_#291044]">
                <Check size={52} strokeWidth={4} />
              </div>

              <h1 className="mt-6 text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-5xl">
                Payment
                <span className="block text-[#6b3fa0]">Successful!</span>
              </h1>

              <p className="mt-3 text-sm font-semibold text-[#291044]/80 sm:text-base">
                Your payment has been verified. Welcome to the Purple
                family. Let&apos;s make it count.
              </p>

              <div className="mt-6 rounded-2xl border-[3px] border-dashed border-[#291044]/60 bg-white/50 px-4 py-3">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#291044]/60">
                  Transaction ID
                </p>
                <p className="mt-1 break-all text-sm font-bold">{txnId}</p>
              </div>

              <Link
                href="/dashboard/membership"
                className="group mt-7 flex min-h-13 w-full items-center justify-center gap-2 rounded-full border-[3px] border-[#291044] bg-[#291044] px-6 py-3.5 text-sm font-black uppercase tracking-wide text-[#ccff00] shadow-[4px_4px_0_#6b3fa0] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#6b3fa0] active:translate-y-0.5 active:shadow-[2px_2px_0_#6b3fa0]"
              >
                Go to Dashboard
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/"
                className="mt-3 inline-block text-xs font-bold underline decoration-2 underline-offset-4"
              >
                Back to home
              </Link>
            </>
          )}

          {/* PENDING */}
          {status === "pending" && (
            <>
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-[4px] border-[#291044] bg-[#ccff00] shadow-[4px_4px_0_#291044]">
                <Clock size={40} strokeWidth={3} />
              </div>

              <h1 className="mt-5 text-3xl font-black uppercase leading-none tracking-tight">
                Payment Processing
              </h1>

              <p className="mt-3 text-sm font-semibold text-[#291044]/75">
                Your payment is not yet confirmed. Give it a minute and
                check again.
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-[3px] border-[#291044] bg-[#6b3fa0] px-6 py-3 text-sm font-black uppercase tracking-wide text-white shadow-[4px_4px_0_#291044] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_#291044]"
              >
                <RotateCw size={17} />
                Check Again
              </button>
            </>
          )}

          {/* FAILED / INVALID */}
          {(status === "failed" || status === "invalid") && (
            <>
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-[4px] border-[#291044] bg-[#ff6bd6] shadow-[4px_4px_0_#291044]">
                <X size={42} strokeWidth={4} />
              </div>

              <h1 className="mt-5 text-3xl font-black uppercase leading-none tracking-tight">
                Payment Not Confirmed
              </h1>

              <p className="mt-3 text-sm font-semibold text-[#291044]/75">
                We could not confirm your payment. If money was deducted,
                it will be refunded or confirmed shortly.
              </p>

              <Link
                href="/"
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-[3px] border-[#291044] bg-[#ccff00] px-6 py-3 text-sm font-black uppercase tracking-wide text-[#291044] shadow-[4px_4px_0_#291044] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_#291044]"
              >
                Back to home
                <ArrowRight size={17} />
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

// useSearchParams needs a Suspense boundary in the Next.js App Router
export default function PaymentSuccess() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#6b3fa0]">
          <Loader2 size={40} className="animate-spin text-[#ccff00]" />
        </main>
      }
    >
      <PaymentStatus />
    </Suspense>
  );
}