"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Gift, Link2, MessageCircle } from "lucide-react";
import { Bricolage_Grotesque } from "next/font/google";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

export default function CharterCoachReferral() {
  const [referral, setReferral] = useState(null);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadReferral() {
      try {
        const res = await fetch("/api/member/referral-link");
        const data = await res.json();
        if (mounted && data.success) setReferral(data);
      } catch (error) {
        console.error("Referral error:", error);
      }
    }

    loadReferral();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!referral) return null;

  const message = `Hey! Join our community using my referral link:\n${referral.referralLink}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(referral.referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Unable to copy link");
    }
  };

  const shareWhatsApp = () => {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const shareNative = async () => {
    if (!navigator.share) return copyLink();
    try {
      await navigator.share({
        title: "Join Our Community",
        text: `Join our community with ${referral.memberName}!`,
        url: referral.referralLink,
      });
    } catch (error) {
      if (error.name !== "AbortError") console.error(error);
    }
  };

  return (
    <div className={display.className}>
      <style>{`
        @keyframes cc-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes cc-side { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: translateX(0); } }
        .cc-side { animation: cc-side .5s ease-out .6s both; }
        .cc-up { animation: cc-up .35s cubic-bezier(.2,.9,.3,1); }
        @media (prefers-reduced-motion: reduce) { .cc-up, .cc-side { animation: none; } }
      `}</style>

      {/* Closed: small icon with the line beside it */}
      {!open && (
        // Change bottom-24 to sit neatly above your chat/WhatsApp icon
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label="Refer someone"
          className="fixed bottom-24 right-4 z-50 flex items-center gap-2 text-[#1b0b2e]"
        >
          <span className="cc-side rounded-full border-2 border-[#d4ff3f] bg-[#6b3fa0] px-3 py-2.5 text-xs  text-white font-bold shadow-lg">
            Refer someone
          </span>
          <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#6b3fa0] bg-[#d4ff3f] shadow-lg">
            <Gift size={22} />
          </span>
        </button>
      )}

      {/* Open: bottom sheet */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cc-title"
            className="cc-up max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2.5rem] bg-[#d4ff3f] pb-[env(safe-area-inset-bottom)] text-[#1b0b2e] shadow-2xl sm:mb-4 sm:rounded-[2.5rem]"
          >
            <div className="px-6 pt-3 text-center">
              <div className="mx-auto h-1.5 w-16 rounded-full bg-[#6b3fa0]" />
              <div className="mx-auto mt-8 flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-white bg-[#6b3fa0] text-[#d4ff3f] shadow-xl">
                <Gift size={48} strokeWidth={2.2} />
              </div>
            </div>

            <div className="px-6 pt-7 pb-6 text-center">
              <h3 id="cc-title" className="text-xl font-bold">
                Refer someone to Purple Club
              </h3>
              <p className="mt-1 text-sm">
                Share your Charter Coach link and grow together.
              </p>

              <div className="mt-6 flex items-center gap-2 rounded-full bg-white py-1.5 pl-4 pr-1.5">
                <Link2 size={18} className="shrink-0 text-gray-400" />
                <span className="flex-1 truncate text-left text-sm text-gray-600">
                  {referral.referralLink}
                </span>
                <button
                  type="button"
                  onClick={copyLink}
                  className="flex items-center gap-1.5 rounded-full bg-[#d4ff3f] border border-[#1b0b2e] px-4 py-2 text-xs font-bold"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span aria-live="polite">{copied ? "Copied!" : "Copy"}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={shareWhatsApp}
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#6b3fa0]"
              >
                <MessageCircle size={18} />
                Share on WhatsApp
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#1b0b2e]/15 p-5">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full border-2 border-[#1b0b2e] py-3.5 text-sm font-bold"
              >
                Maybe later
              </button>
              <button
                type="button"
                onClick={shareNative}
                className="rounded-full bg-[#6b3fa0] py-3.5 text-sm font-bold text-white"
              >
                Share now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}