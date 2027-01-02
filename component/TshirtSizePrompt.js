"use client";

import { useEffect, useRef, useState } from "react";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import Shirt3D from "./Shirt3D";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap" });

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

// Saved size kept in this browser so we can skip the API call
const readCache = (key) => {
  try {
    const value = localStorage.getItem(key);
    return SIZES.includes(value) ? value : "";
  } catch {
    return "";
  }
};
const writeCache = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage blocked: the API is simply called next time
  }
};
// <TshirtSizePrompt />        floating popup
// <TshirtSizePrompt inline /> button for the profile card
export default function TshirtSizePrompt({ inline = false, userId }) {
  const cacheKey = userId ? `tshirtSize:${userId}` : "tshirtSize";
  const [eligible, setEligible] = useState(false);
  const [savedSize, setSavedSize] = useState("");
  const [showPrompt, setShowPrompt] = useState(false);
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState("");
  const [drag, setDrag] = useState(null); // free position while sliding
  const autoOpen = useRef(null);

  // open the popup by itself 3 seconds after the page loads
  useEffect(() => {
    if (inline) return; // the profile button opens on click only
    autoOpen.current = setTimeout(() => setOpen(true), 3000);
    return () => clearTimeout(autoOpen.current);
  }, [inline]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkSize() {
      const cached = readCache(cacheKey);
      if (cached) {
        setSize(cached);
        setSavedSize(cached);
        setEligible(true);
        setShowPrompt(false);
        setLoading(false);
        return; // no API call needed
      }

      try {
        const res = await fetch("/api/member/tshirt", { cache: "no-store" });
        const data = await res.json();

        if (res.ok && data.success && data.eligible) {
          setEligible(true);
          setShowPrompt(data.showPrompt);
          if (data.tshirtSize) {
            setSize(data.tshirtSize);
            setSavedSize(data.tshirtSize);
            writeCache(cacheKey, data.tshirtSize);
          }
        }
      } catch (err) {
        console.error("T-shirt size check failed:", err);
      } finally {
        setLoading(false);
      }
    }

    checkSize();
  }, [cacheKey]);

  async function saveSize() {
    if (!size) {
      setError("Please select your T-shirt size.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/member/tshirt", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ size }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Unable to save size.");
      }

      setSavedSize(size);
      writeCache(cacheKey, size);
      setShowPrompt(false);
      setOpen(false);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  function pickSize(value) {
    setSize(value);
    setError("");
  }

  if (loading || !(inline ? eligible : showPrompt)) return null;

  // the drop rests on M until a size is picked
  const index = size ? Math.max(SIZES.indexOf(size), 0) : SIZES.indexOf("M");
  const last = SIZES.length - 1;
  const at = (i) => `calc(22px + (100% - 44px) * ${i / last})`;

  function slide(value) {
    setDrag(value);
    pickSize(SIZES[Math.round(value)]);
  }

  return (
    <>
      <style>{CSS}</style>

      {inline && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`${dmSans.className} mt-4 flex w-full items-center gap-3 rounded-xl bg-[#c6f432] px-3 py-2.5 text-left text-[#1d0636] shadow-[inset_0_2px_4px_rgba(255,255,255,.6),inset_0_-4px_8px_rgba(77,124,15,.3)] active:scale-[0.98]`}
        >
          <img src="/front.webp" alt="" className="h-9 w-8 shrink-0 object-contain" />
          <span className={`${bricolage.className} flex-1 text-base font-extrabold`}>
            {savedSize ? "Your T-shirt size" : "Select T-shirt size"}
          </span>
          <span className="rounded-full bg-[#1d0636] px-3 py-1 text-xs font-bold text-white">
            {savedSize || "Choose"}
          </span>
        </button>
      )}

      {!inline && !open && (
        <button type="button" onClick={() => {
          clearTimeout(autoOpen.current); // already opened by hand
          setOpen(true);
        }} className={`${dmSans.className} tss-glass`}>
          <img src="/front.webp" alt="" className="w-7 h-8 object-contain shrink-0" />
          <span className="flex-1">
            <span className={`${bricolage.className} block font-extrabold text-lg leading-tight tracking-[-0.03em]`}>Pick your T-shirt size</span>
          </span>
          <span className="text-2xl pr-1" aria-hidden="true">›</span>
        </button>
      )}

      {open && (
        <div className={`${dmSans.className} fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm sm:p-4`}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tss-title"
            className="w-full max-w-md max-h-[94dvh] overflow-y-auto rounded-t-[2rem] sm:rounded-[2rem] border border-white/20 p-5 text-white shadow-2xl"
            style={{ background: "radial-gradient(circle at 50% 22%, #7b2fc4, #1d0636 65%)" }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/20 pb-4">
              <h2
                id="tss-title"
                className={`${bricolage.className} text-3xl font-extrabold leading-[0.95] tracking-[-0.05em]`}
              >
                Select Your T-shirt Size
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSize(savedSize); // drop an unsaved choice
                  setError("");
                  setOpen(false);
                }}
                disabled={saving}
                className="w-9 h-9 shrink-0 rounded-full bg-white/10 text-2xl leading-none"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <Shirt3D />

            <div className="mt-5 flex items-end justify-between">
              <label
                htmlFor="tss-size"
                className="text-xs font-bold uppercase tracking-[0.18em] text-white/60"
              >
                Choose your size
              </label>
              <span
                className={`${bricolage.className} text-4xl font-extrabold leading-none tracking-[-0.05em] text-[#c6f432]`}
              >
                {size || "–"}
              </span>
            </div>

            <div
              className={`tss-liquid mt-3 ${drag !== null ? "is-dragging" : ""}`}
              style={{ "--x": at(drag ?? index) }}
            >
              <span className="tss-track" aria-hidden="true">
                <span className="tss-fill" />
              </span>
              <span className="tss-trail" aria-hidden="true" />
              <span className="tss-drop" aria-hidden="true" />
              {/* invisible native slider keeps touch and screen reader support */}
              <input
                id="tss-size"
                type="range"
                min="0"
                max={last}
                step="any"
                value={drag ?? index}
                aria-valuetext={size || "No size selected"}
                onChange={(e) => slide(Number(e.target.value))}
                onPointerDown={(e) => slide(Number(e.currentTarget.value))}
                onPointerUp={(e) => {
                  pickSize(SIZES[Math.round(e.currentTarget.value)]);
                  setDrag(null); // glide onto the nearest size
                }}
                onPointerCancel={() => setDrag(null)}
                onBlur={() => setDrag(null)}
                onKeyDown={(e) => {
                  const next = {
                    ArrowLeft: index - 1,
                    ArrowDown: index - 1,
                    ArrowRight: index + 1,
                    ArrowUp: index + 1,
                    Home: 0,
                    End: last,
                  }[e.key];
                  if (next === undefined) return;
                  e.preventDefault();
                  pickSize(SIZES[Math.min(Math.max(next, 0), last)]);
                }}
              />
            </div>

            <div className="relative h-8">
              {SIZES.map((item, i) => (
                <button
                  key={item}
                  type="button"
                  tabIndex={-1}
                  onClick={() => pickSize(item)}
                  className={`absolute top-0 -translate-x-1/2 py-1 text-xs font-bold ${
                    size === item ? "text-[#c6f432]" : "text-white/60"
                  }`}
                  style={{ left: at(i) }}
                >
                  {item}
                </button>
              ))}
            </div>

            {error && <p role="alert" className="text-red-300 text-sm mt-3">{error}</p>}

            <button
              type="button"
              onClick={saveSize}
              disabled={!size || saving}
              className="w-full mt-4 rounded-full py-3.5 font-bold bg-[#c6f432] shadow-[inset_0_2px_6px_rgba(255,255,255,0.45),inset_0_-4px_8px_rgba(0,0,0,0.3)] text-[#1d0636] disabled:opacity-40"
            >
              {saving ? "Saving..." : size ? `Save size ${size}` : "Choose a size"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

const CSS = `
.tss-glass{position:fixed;left:16px;width:max-content;max-width:calc(100% - 32px);z-index:90;
  bottom:calc(80px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:10px;
  padding:8px 14px 8px 12px;text-align:left;color:#142000;border-radius:999px;overflow:hidden;
  background:#c6f432;
  border:1px solid #e4ff8a;
  box-shadow:inset 0 2px 4px rgba(255,255,255,.6),inset 0 -4px 8px rgba(77,124,15,.35),
    0 8px 22px rgba(0,0,0,.3);
  transition:transform .2s}
.tss-glass:active{transform:scale(.97)}
.tss-glass::after{content:"";position:absolute;top:0;bottom:0;width:35%;left:-45%;pointer-events:none;
  background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);
  animation:tss-sheen 3.5s ease-in-out infinite}
@keyframes tss-sheen{0%,50%{left:-45%}100%{left:120%}}
.tss-liquid{position:relative;height:52px}
.tss-liquid input{-webkit-appearance:none;appearance:none;position:absolute;inset:0;width:100%;height:100%;
  margin:0;opacity:0;cursor:pointer;touch-action:pan-y}
.tss-liquid input::-webkit-slider-thumb{-webkit-appearance:none;width:44px;height:44px}
.tss-liquid input::-moz-range-thumb{width:44px;height:44px;border:0}
.tss-track{position:absolute;left:0;right:0;top:17px;height:18px;border-radius:999px;overflow:hidden;
  background:rgba(255,255,255,.12);box-shadow:inset 0 2px 5px rgba(0,0,0,.4),0 1px 0 rgba(255,255,255,.2)}
.tss-fill{position:absolute;top:0;bottom:0;left:0;width:var(--x);border-radius:999px;
  background:linear-gradient(180deg,#eaff9a,#c6f432 45%,#8fc20f)}
.tss-trail,.tss-drop{position:absolute;top:50%;left:var(--x);translate:-50% -50%;border-radius:50%;
  pointer-events:none}
.tss-trail{width:28px;height:28px;background:rgba(198,244,50,.75);filter:blur(2px)}
.tss-drop{width:44px;height:44px;border:1px solid rgba(255,255,255,.85);
  background:radial-gradient(circle at 32% 26%,#fff 0 7%,rgba(255,255,255,.35) 22%,transparent 40%),
    linear-gradient(160deg,rgba(234,255,154,.65),rgba(198,244,50,.45) 55%,rgba(143,194,15,.85));
  -webkit-backdrop-filter:blur(3px) saturate(200%);backdrop-filter:blur(3px) saturate(200%);
  box-shadow:inset 0 -6px 10px rgba(77,124,15,.45),inset 0 3px 6px rgba(255,255,255,.75),
    0 6px 20px rgba(198,244,50,.55)}
/* springy settle after release */
.tss-fill{transition:width .45s cubic-bezier(.34,1.4,.64,1)}
.tss-drop{transition:left .45s cubic-bezier(.34,1.4,.64,1),scale .35s cubic-bezier(.34,2,.64,1)}
.tss-trail{transition:left .6s cubic-bezier(.34,1.4,.64,1)}
/* follows the finger closely; the trail lags behind like liquid */
.is-dragging .tss-fill{transition:width .06s linear}
.is-dragging .tss-drop{scale:1.28 .92;transition:left .06s linear,scale .35s cubic-bezier(.34,2,.64,1)}
.is-dragging .tss-trail{transition:left .22s ease-out}
.tss-liquid:has(input:focus-visible) .tss-drop{outline:3px solid #fff;outline-offset:3px}
@media (prefers-reduced-motion:reduce){.tss-glass::after{animation:none;display:none}
  .tss-fill,.tss-drop,.tss-trail{transition:none!important}}
`;