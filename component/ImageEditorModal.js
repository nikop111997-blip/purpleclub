"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import {
  Aperture,
  Check,
  ChevronDown,
  Contrast,
  Crop,
  Eye,
  FlipHorizontal,
  Layers,
  LayoutGrid,
  Loader2,
  Palette,
  Plus,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Undo2,
  Wand2,
  X,
} from "lucide-react";
import {
  DEFAULT_ADJ,
  PRESETS,
  canvasToBlob,
  exportJpeg,
  fileToCanvas,
  renderToCanvas,
  transformCanvas,
} from "@/lib/imageEngine";

/* ───────────── config ───────────── */

const ACCENT = "#B9D63B";

const TRACK = {
  temperature: "linear-gradient(90deg,#2563eb,#7c8ea6 50%,#f59e0b)",
  tint: "linear-gradient(90deg,#16a34a,#4b4b55 50%,#d946ef)",
  vibrance: "linear-gradient(90deg,#3b2a6b,#ef4444 40%,#facc15 70%,#a855f7)",
  saturation: "linear-gradient(90deg,#4b4b55,#7c3aed 60%,#d946ef)",
  hue: "linear-gradient(90deg,#ef4444,#eab308,#22c55e,#06b6d4,#3b82f6,#d946ef,#ef4444)",
};

const it = (key, label, extra = {}) => ({ key, label, min: -100, max: 100, ...extra });
const pos = { min: 0, max: 100 };

const BASIC = [
  { id: "light", title: "Light", icon: Sun, items: [it("exposure", "Exposure"), it("contrast", "Contrast"), it("highlights", "Highlights"), it("shadows", "Shadows")] },
  { id: "color", title: "Color", icon: Palette, items: [it("temperature", "Temperature", { track: TRACK.temperature }), it("tint", "Tint", { track: TRACK.tint }), it("vibrance", "Vibrance", { track: TRACK.vibrance }), it("saturation", "Saturation", { track: TRACK.saturation })] },
  { id: "effect", title: "Effect", icon: Wand2, items: [it("blur", "Blur", pos), it("texture", "Texture"), it("dehaze", "Dehaze"), it("grain", "Grain", pos)] },
];

const ADVANCED = [
  { id: "tone", title: "Tone", icon: Contrast, items: [it("whites", "Whites"), it("blacks", "Blacks")] },
  { id: "look", title: "Look", icon: Aperture, items: [it("hue", "Hue", { min: -180, max: 180, track: TRACK.hue }), it("fade", "Fade", pos), it("vignette", "Vignette"), it("mono", "Black & white", pos), it("sepia", "Sepia", pos)] },
  { id: "detail", title: "Detail", icon: Sparkles, items: [it("sharpen", "Sharpen", pos)] },
];

const ASPECTS = [
  { id: "orig", label: "Original" },
  { id: "16:9", label: "16:9", v: 16 / 9 },
  { id: "4:3", label: "4:3", v: 4 / 3 },
  { id: "1:1", label: "1:1", v: 1 },
  { id: "3:4", label: "3:4", v: 3 / 4 },
];

const SWATCHES = ["#ffffff", "#000000", "#4B176B", "#B9D63B", "#e5e7eb", "#f97316"];

/* ───────────── small UI pieces ───────────── */

const RANGE_CLASS =
  "h-6 w-full min-w-0 cursor-pointer appearance-none rounded-md bg-transparent outline-none " +
  "focus-visible:ring-2 focus-visible:ring-white/60 " +
  "[&::-webkit-slider-runnable-track]:h-6 [&::-webkit-slider-runnable-track]:rounded-md " +
  "[&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-1.5 [&::-webkit-slider-thumb]:appearance-none " +
  "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md " +
  "[&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-1.5 [&::-moz-range-thumb]:rounded-full " +
  "[&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white";

function Slider({ label, value, min = -100, max = 100, step = 1, track, format, onChange }) {
  const pct = ((value - min) / (max - min)) * 100;
  let bg = track;
  if (!bg) {
    const mid = min < 0 ? ((0 - min) / (max - min)) * 100 : 0;
    const a = Math.min(mid, pct);
    const b = Math.max(mid, pct);
    bg = `linear-gradient(90deg,#222227 ${a}%,#6b6b78 ${a}%,#6b6b78 ${b}%,#222227 ${b}%)`;
  }
  return (
    <div className="flex items-center gap-2.5 py-[5px]">
      <span
        className="w-[76px] shrink-0 truncate text-[11px] text-zinc-400"
        onDoubleClick={() => onChange(min < 0 ? 0 : min)}
      >
        {label}
      </span>
      <button
        type="button"
        title="Reset"
        onClick={() => onChange(min < 0 ? 0 : min)}
        className="grid h-6 w-10 shrink-0 place-items-center rounded-md bg-[#1b1b1f] text-[11px] tabular-nums text-zinc-300 hover:bg-[#26262b]"
      >
        {format ? format(value) : value}
      </button>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        onDoubleClick={() => onChange(min < 0 ? 0 : min)}
        className={RANGE_CLASS}
        style={{ background: bg }}
      />
    </div>
  );
}

function Section({ icon: Icon, title, open, onToggle, children }) {
  return (
    <div className="border-b border-white/[0.07] px-4 py-3">
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-2.5 text-left text-[13px] font-semibold text-zinc-100">
        <Icon size={16} className="text-zinc-300" />
        {title}
        <span className="ml-auto grid h-5 w-5 place-items-center rounded-full bg-white/10">
          <ChevronDown size={12} className={`transition-transform ${open ? "" : "-rotate-90"}`} />
        </span>
      </button>
      {open && <div className="mt-2.5">{children}</div>}
    </div>
  );
}

function ToolBtn({ icon: Icon, label, active, disabled, onClick }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-10 w-10 place-items-center rounded-xl transition disabled:opacity-35 ${
        active ? "bg-white/15 text-white" : "text-zinc-400 hover:bg-white/10 hover:text-white"
      }`}
    >
      <Icon size={18} />
    </button>
  );
}

const Divider = () => <span className="mx-0.5 h-5 w-px bg-white/10" />;

/* ───────────── main component ───────────── */

export default function ImageEditorModal({ file, onCancel, onSave }) {
  const [orig, setOrig] = useState(null); // canvas
  const [cut, setCut] = useState(null); // canvas (background removed)
  const [useCut, setUseCut] = useState(false);
  const [bg, setBg] = useState("#ffffff");

  const [tool, setTool] = useState("adjust"); // adjust | crop | bg
  const [tab, setTab] = useState("basic");
  const [open, setOpen] = useState({ presets: true, light: true, color: true, effect: true, tone: true, look: true, detail: true });

  const [adj, setAdj] = useState(DEFAULT_ADJ);
  const [custom, setCustom] = useState([]);
  const [thumbs, setThumbs] = useState({});
  const [comparing, setComparing] = useState(false);

  const [committed, setCommitted] = useState(null); // crop rect in source px
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspectId, setAspectId] = useState("4:3");
  const [cropPixels, setCropPixels] = useState(null);
  const [cropUrl, setCropUrl] = useState(null);

  const [removing, setRemoving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const displayRef = useRef(null);
  const frame = useRef(0);

  const work = useCut && cut ? cut : orig;
  const busy = removing || saving;

  /* lock page scroll + Esc to close */
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && !saving && onCancel();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onCancel, saving]);

  /* load + downscale the picked file */
  useEffect(() => {
    let dead = false;
    fileToCanvas(file)
      .then((c) => !dead && setOrig(c))
      .catch(() => !dead && setError("Couldn't read this image. Please use a JPG, PNG or WebP photo."));
    return () => {
      dead = true;
    };
  }, [file]);

  /* live preview (processed canvas) */
  useEffect(() => {
    if (!work || tool === "crop" || !displayRef.current) return;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const rect = committed || { x: 0, y: 0, width: work.width, height: work.height };
      const s = Math.min(1, 1000 / Math.max(rect.width, rect.height));
      const w = Math.max(1, Math.round(rect.width * s));
      const h = Math.max(1, Math.round(rect.height * s));
      const out = renderToCanvas({
        source: work,
        rect,
        width: w,
        height: h,
        adj: comparing ? DEFAULT_ADJ : adj,
        background: useCut ? bg : null,
      });
      const el = displayRef.current;
      if (!el) return;
      el.width = w;
      el.height = h;
      el.getContext("2d").drawImage(out, 0, 0);
    });
    return () => cancelAnimationFrame(frame.current);
  }, [work, committed, adj, comparing, useCut, bg, tool]);

  /* preset thumbnails */
  useEffect(() => {
    if (!work) return;
    const rect = committed || { x: 0, y: 0, width: work.width, height: work.height };
    const side = Math.min(rect.width, rect.height);
    const sq = { x: rect.x + (rect.width - side) / 2, y: rect.y + (rect.height - side) / 2, width: side, height: side };
    const next = {};
    for (const p of [...PRESETS, ...custom]) {
      next[p.id] = renderToCanvas({ source: work, rect: sq, width: 96, height: 96, adj: p.adj, background: useCut ? bg : null }).toDataURL("image/jpeg", 0.7);
    }
    setThumbs(next);
  }, [work, committed, custom, useCut, bg]);

  /* image URL for the cropper (only while cropping) */
  useEffect(() => {
    if (!work || tool !== "crop") return;
    let url;
    let dead = false;
    canvasToBlob(work, useCut ? "image/png" : "image/jpeg", 0.92).then((b) => {
      if (dead) return;
      url = URL.createObjectURL(b);
      setCropUrl(url);
    });
    return () => {
      dead = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [work, useCut, tool]);

  const onCropComplete = useCallback((_, px) => setCropPixels(px), []);

  const aspectValue = (() => {
    const a = ASPECTS.find((x) => x.id === aspectId);
    if (a?.v) return a.v;
    return work ? work.width / work.height : 1;
  })();

  /* ── actions ── */

  function selectTool(next) {
    if (busy) return;
    if (tool === "crop" && next !== "crop" && cropPixels) setCommitted(cropPixels);
    if (next === "crop") {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCropPixels(null);
    }
    setTool(next);
  }

  function transform(op) {
    if (busy || !orig) return;
    setOrig((c) => transformCanvas(c, op));
    setCut((c) => (c ? transformCanvas(c, op) : c));
    setCommitted(null);
    setCropPixels(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  }

  function resetAll() {
    setAdj(DEFAULT_ADJ);
    setCommitted(null);
    setCropPixels(null);
  }

  function setValue(key, v) {
    setAdj((a) => ({ ...a, [key]: v }));
  }

  async function removeBg() {
    if (!orig) return;
    if (cut) {
      setUseCut((v) => !v);
      return;
    }
    setError("");
    setRemoving(true);
    setProgress(0);
    try {
      // Dynamic import => never evaluated on the server
      const { removeBackground } = await import("@imgly/background-removal");
      const input = await canvasToBlob(orig, "image/jpeg", 0.92);
      const out = await removeBackground(input, {
        model: "isnet_quint8",
        output: { format: "image/png" },
        progress: (_k, cur, tot) => tot && setProgress(Math.round((cur / tot) * 100)),
      });
      const bmp = await createImageBitmap(out);
      const c = document.createElement("canvas");
      c.width = bmp.width;
      c.height = bmp.height;
      c.getContext("2d").drawImage(bmp, 0, 0);
      bmp.close?.();
      setCut(c);
      setUseCut(true);
    } catch (e) {
      console.error("BG removal failed:", e);
      setError("Background removal failed. Check your connection and try again.");
    } finally {
      setRemoving(false);
    }
  }

  async function handleSave() {
    if (!work) return;
    setSaving(true);
    setError("");
    try {
      await new Promise((r) => setTimeout(r, 30)); // let the spinner paint
      const rect =
        tool === "crop" && cropPixels
          ? cropPixels
          : committed || { x: 0, y: 0, width: work.width, height: work.height };
      const blob = await exportJpeg({ source: work, rect, adj, background: useCut ? bg : "#ffffff" });
      await onSave(blob); // parent uploads; must throw on failure
    } catch (e) {
      setError(e.message || "Something went wrong");
      setSaving(false);
    }
  }

  const activePreset = [...PRESETS, ...custom].find((p) => Object.keys(DEFAULT_ADJ).every((k) => p.adj[k] === adj[k]));

  const renderItems = (sections) =>
    sections.map((s) => (
      <Section key={s.id} icon={s.icon} title={s.title} open={open[s.id]} onToggle={() => setOpen((o) => ({ ...o, [s.id]: !o[s.id] }))}>
        {s.items.map((i) => (
          <Slider key={i.key} label={i.label} value={adj[i.key]} min={i.min} max={i.max} track={i.track} onChange={(v) => setValue(i.key, v)} />
        ))}
      </Section>
    ));

  /* ───────────── render ───────────── */

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm lg:flex lg:items-center lg:justify-center lg:p-6">
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#0b0b0d] text-zinc-100 lg:h-[min(780px,92vh)] lg:max-w-6xl lg:rounded-3xl lg:border lg:border-white/10 lg:shadow-2xl">
        {/* header */}
        <div className="flex h-12 shrink-0 items-center gap-2 border-b border-white/[0.07] px-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Close editor"
            className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <X size={18} />
          </button>
          <h2 className="text-sm font-semibold">Edit photo</h2>
          <button
            type="button"
            onClick={handleSave}
            disabled={busy || !work}
            className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-black transition hover:brightness-110 disabled:opacity-50"
            style={{ background: ACCENT }}
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            {saving ? "Saving…" : "Save photo"}
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* stage */}
          <div
            className="relative min-h-0 flex-1"
            style={{
              background:
                "radial-gradient(90% 70% at 85% 110%, rgba(185,214,59,0.16) 0%, rgba(185,214,59,0) 60%), radial-gradient(80% 80% at 10% 0%, rgba(106,63,158,0.28) 0%, rgba(106,63,158,0) 60%), #0b0b0d",
            }}
          >
            {tool === "crop" ? (
              cropUrl && (
                <Cropper
                  image={cropUrl}
                  crop={crop}
                  zoom={zoom}
                  aspect={aspectValue}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                  style={{ containerStyle: { background: useCut ? bg : "transparent", bottom: 64 } }}
                />
              )
            ) : (
              <div className="absolute inset-0 flex items-center justify-center p-3 pb-[72px] lg:p-6 lg:pb-[84px]">
                <canvas ref={displayRef} className="rounded-xl shadow-2xl shadow-black/60" style={{ maxWidth: "100%", maxHeight: "100%" }} />
              </div>
            )}

            {tool !== "crop" && work && (
              <button
                type="button"
                onPointerDown={() => setComparing(true)}
                onPointerUp={() => setComparing(false)}
                onPointerLeave={() => setComparing(false)}
                onPointerCancel={() => setComparing(false)}
                onContextMenu={(e) => e.preventDefault()}
                className="absolute left-3 top-3 inline-flex touch-none select-none items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-[11px] font-medium text-zinc-200 backdrop-blur"
              >
                <Eye size={13} />
                {comparing ? "Original" : "Hold to compare"}
              </button>
            )}

            {/* floating toolbar */}
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-white/10 bg-black/70 p-1.5 backdrop-blur-md">
              <ToolBtn icon={SlidersHorizontal} label="Adjust" active={tool === "adjust"} onClick={() => selectTool("adjust")} />
              <ToolBtn icon={Crop} label="Crop" active={tool === "crop"} onClick={() => selectTool("crop")} disabled={!work} />
              <ToolBtn icon={Sparkles} label="Background" active={tool === "bg"} onClick={() => selectTool("bg")} disabled={!work} />
              <Divider />
              <ToolBtn icon={RotateCcw} label="Rotate left" onClick={() => transform("rotateL")} disabled={!work} />
              <ToolBtn icon={RotateCw} label="Rotate right" onClick={() => transform("rotateR")} disabled={!work} />
              <ToolBtn icon={FlipHorizontal} label="Flip" onClick={() => transform("flipH")} disabled={!work} />
              <Divider />
              <ToolBtn icon={Undo2} label="Reset adjustments & crop" onClick={resetAll} disabled={!work} />
            </div>

            {/* loading overlay */}
            {(!work && !error) || removing ? (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/65 px-6 text-center text-xs text-zinc-200">
                <Loader2 className="animate-spin" />
                {removing ? (
                  <>
                    <span>{progress > 0 ? `Removing background… ${progress}%` : "Preparing…"}</span>
                    <div className="h-1 w-48 overflow-hidden rounded-full bg-white/15">
                      <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, background: ACCENT }} />
                    </div>
                    <span className="text-zinc-400">The first run downloads the model (~40 MB).</span>
                  </>
                ) : (
                  <span>Loading photo…</span>
                )}
              </div>
            ) : null}

            {error && (
              <div className="absolute inset-x-3 top-12 z-20 flex items-start gap-2 rounded-xl bg-red-600 px-3 py-2 text-xs text-white shadow-lg">
                <span className="flex-1">{error}</span>
                <button type="button" onClick={() => setError("")} aria-label="Dismiss">
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          {/* panel: right column on desktop, bottom sheet on mobile */}
          <aside className="flex h-[46dvh] shrink-0 flex-col rounded-t-2xl border-t border-white/10 bg-[#111113] lg:h-auto lg:w-[360px] lg:rounded-none lg:border-l lg:border-t-0">
            <div className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-white/20 lg:hidden" />

            {tool === "adjust" && (
              <>
                <div className="shrink-0 p-3">
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#1a1a1d] p-1">
                    {[
                      ["basic", "Basic", SlidersHorizontal],
                      ["advanced", "Advanced", LayoutGrid],
                    ].map(([id, label, Icon]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setTab(id)}
                        className={`flex h-9 items-center justify-center gap-2 rounded-lg text-xs font-medium transition ${
                          tab === id ? "bg-[#2a2a2f] text-white" : "text-zinc-500 hover:text-zinc-300"
                        }`}
                      >
                        <Icon size={14} />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-white/[0.07]">
                  {tab === "basic" ? (
                    <>
                      <Section icon={Layers} title="Presets" open={open.presets} onToggle={() => setOpen((o) => ({ ...o, presets: !o.presets }))}>
                        <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1">
                          {[...PRESETS, ...custom].map((p) => (
                            <div key={p.id} className="relative shrink-0">
                              <button
                                type="button"
                                onClick={() => setAdj({ ...p.adj })}
                                className={`block h-14 w-14 overflow-hidden rounded-lg border-2 bg-[#1b1b1f] transition ${
                                  activePreset?.id === p.id ? "border-white" : "border-transparent hover:border-white/30"
                                }`}
                                aria-label={p.label}
                                title={p.label}
                              >
                                {thumbs[p.id] && <img src={thumbs[p.id]} alt="" className="h-full w-full object-cover" />}
                              </button>
                              <span className="mt-1 block w-14 truncate text-center text-[10px] text-zinc-500">{p.label}</span>
                              {p.id.startsWith("c_") && (
                                <button
                                  type="button"
                                  aria-label={`Delete ${p.label}`}
                                  onClick={() => setCustom((c) => c.filter((x) => x.id !== p.id))}
                                  className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-black text-zinc-300"
                                >
                                  <X size={10} />
                                </button>
                              )}
                            </div>
                          ))}
                          <button
                            type="button"
                            title="Save current look as a preset"
                            aria-label="Save current look as a preset"
                            onClick={() => setCustom((c) => [...c, { id: `c_${Date.now()}`, label: `Mine ${c.length + 1}`, adj: { ...adj } }])}
                            className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-[#1b1b1f] text-zinc-400 hover:bg-[#26262b] hover:text-white"
                          >
                            <Plus size={18} />
                          </button>
                        </div>
                      </Section>
                      {renderItems(BASIC)}
                    </>
                  ) : (
                    renderItems(ADVANCED)
                  )}
                </div>
              </>
            )}

            {tool === "crop" && (
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
                <div>
                  <p className="mb-2 text-xs font-medium text-zinc-400">Aspect ratio</p>
                  <div className="flex flex-wrap gap-2">
                    {ASPECTS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setAspectId(a.id);
                          setCrop({ x: 0, y: 0 });
                          setZoom(1);
                        }}
                        className={`h-9 rounded-lg px-3.5 text-xs font-medium transition ${
                          aspectId === a.id ? "bg-white text-black" : "bg-[#1b1b1f] text-zinc-300 hover:bg-[#26262b]"
                        }`}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                </div>
                <Slider label="Zoom" value={zoom} min={1} max={3} step={0.01} format={(v) => `${v.toFixed(1)}x`} onChange={setZoom} />
                <p className="text-xs leading-relaxed text-zinc-500">Drag the photo to reposition it. Pinch or use the zoom slider to resize.</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCommitted(null);
                      selectTool("adjust");
                    }}
                    className="h-10 flex-1 rounded-lg bg-[#1b1b1f] text-xs font-semibold text-zinc-200 hover:bg-[#26262b]"
                  >
                    Use full photo
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTool("adjust")}
                    className="h-10 flex-1 rounded-lg text-xs font-semibold text-black hover:brightness-110"
                    style={{ background: ACCENT }}
                  >
                    Apply crop
                  </button>
                </div>
              </div>
            )}

            {tool === "bg" && (
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
                <div>
                  <p className="text-[13px] font-semibold">Remove background</p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                    Cuts out the subject on your device. Your photo never leaves the browser.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={removeBg}
                  disabled={busy || !orig}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-white text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-50"
                >
                  {removing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  {removing ? "Working…" : cut ? (useCut ? "Restore original background" : "Use cut-out") : "Remove background"}
                </button>

                {useCut && (
                  <div>
                    <p className="mb-2 text-xs font-medium text-zinc-400">Background colour</p>
                    <div className="flex flex-wrap items-center gap-2">
                      {SWATCHES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Background ${c}`}
                          onClick={() => setBg(c)}
                          className={`h-8 w-8 rounded-full border-2 ${bg.toLowerCase() === c.toLowerCase() ? "border-white" : "border-white/20"}`}
                          style={{ background: c }}
                        />
                      ))}
                      <label className="grid h-8 w-8 cursor-pointer place-items-center overflow-hidden rounded-full border-2 border-white/20" title="Custom colour">
                        <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-12 w-12 cursor-pointer border-0 bg-transparent p-0" />
                      </label>
                    </div>
                    <p className="mt-3 text-xs text-zinc-500">Photos are saved as JPEG, so the transparent area is filled with this colour.</p>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}