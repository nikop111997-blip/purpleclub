"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Clock, Loader2, RotateCw } from "lucide-react";

function PaymentFailureContent() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");

  const isPending = reason === "pending";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#6b3fa0] p-5 font-sans">
      {/* Keyframes */}
      <style>{`
        @keyframes pop-in {
          0%   { transform: scale(0.6) rotate(6deg); opacity: 0; }
          70%  { transform: scale(1.05) rotate(0deg); opacity: 1; }
          100% { transform: scale(1) rotate(1.5deg); opacity: 1; }
        }
        @keyframes badge-wiggle {
          0%, 100% { transform: rotate(-8deg); }
          50%      { transform: rotate(4deg) scale(1.06); }
        }
        @keyframes icon-shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-6px); }
          40%, 80% { transform: translateX(6px); }
        }
        .card-pop { animation: pop-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .badge-wiggle { animation: badge-wiggle 1.8s ease-in-out infinite; }
        .icon-shake { animation: icon-shake 0.6s 0.4s ease-in-out both; }
        @media (prefers-reduced-motion: reduce) {
          .card-pop, .badge-wiggle, .icon-shake { animation: none; }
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

      <div className="relative z-10 w-full max-w-md">
        {/* Sticker badge */}
        <div
          className={`badge-wiggle absolute -left-2 -top-5 z-20 rounded-full border-[3px] border-[#291044] px-4 py-1.5 text-xs font-black uppercase tracking-wider text-[#291044] shadow-[3px_3px_0_#291044] sm:-left-6 ${
            isPending ? "bg-[#ccff00]" : "bg-[#ff6bd6]"
          }`}
        >
          {isPending ? "Hold on!" : "Oops!"}
        </div>

        <div className="card-pop relative rounded-[28px] border-[4px] border-[#291044] bg-white p-7 text-center text-[#291044] shadow-[8px_8px_0_#291044] sm:p-9">
          {/* Icon */}
          <div
            className={`icon-shake mx-auto flex h-24 w-24 items-center justify-center rounded-full border-[4px] border-[#291044] shadow-[4px_4px_0_#291044] ${
              isPending ? "bg-[#ccff00]" : "bg-[#ff6bd6]"
            }`}
          >
            {isPending ? (
              <Clock size={46} strokeWidth={3} />
            ) : (
              <span className="text-6xl font-black leading-none">!</span>
            )}
          </div>

          <h1 className="mt-6 text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-3xl">
            Payment
            <span className="block text-[#6b3fa0]">
              {isPending ? "Processing" : "Not Completed"}
            </span>
          </h1>

          <p className="mt-3 text-sm font-semibold leading-relaxed text-[#291044]/75 sm:text-base">
            {isPending
              ? "Your transaction is still being processed."
              : "Your payment could not be confirmed. Please check your payment status before trying again."}
          </p>

          {/* Primary action */}
          <Link
            href="/"
            className="group mt-7 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-[3px] border-[#291044] bg-[#291044] px-6 py-3.5 text-sm font-black uppercase tracking-wide text-[#ccff00] shadow-[4px_4px_0_#6b3fa0] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#6b3fa0] active:translate-y-0.5 active:shadow-[2px_2px_0_#6b3fa0]"
          >
            Return to Website
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>

          {/* Secondary action */}
          {isPending ? (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold underline decoration-2 underline-offset-4"
            >
              <RotateCw size={13} />
              Check again
            </button>
          ) : (
            <Link
              href="/#membership"
              className="mt-4 inline-block text-xs font-bold underline decoration-2 underline-offset-4"
            >
              Try again
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}

// useSearchParams needs a Suspense boundary in the Next.js App Router
export default function PaymentFailure() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#6b3fa0]">
          <Loader2 size={40} className="animate-spin text-[#ccff00]" />
        </main>
      }
    >
      <PaymentFailureContent />
    </Suspense>
  );
}