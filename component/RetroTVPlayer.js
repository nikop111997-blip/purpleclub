"use client"; // needed for Next.js App Router, harmless elsewhere

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Play, Pause, Square, RotateCcw, RotateCw, Volume2, VolumeX,
  Maximize, Minimize, Power, Repeat, SlidersHorizontal, X,
} from "lucide-react";

function loadYouTubeAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT);
    };
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(s);
    }
  });
}

const fmt = (t = 0) =>
  `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

const SPEEDS = [1, 1.25, 1.5, 2, 0.5];

function TVButton({ label, active, className = "", children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`flex h-11 min-w-11 items-center justify-center rounded-lg border-2 border-black px-2 text-sm font-bold shadow-[0_4px_0_#000] transition active:translate-y-1 active:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-white disabled:opacity-40 ${
        active ? "bg-amber-300 text-black" : "bg-stone-200 text-black hover:bg-white"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// Rotary volume knob: drag around it, scroll over it, or use the arrow keys
function VolumeKnob({ value, onChange, disabled }) {
  const knobRef = useRef(null);
  const dragRef = useRef(null);
  const latest = useRef({ value, onChange, disabled });
  latest.current = { value, onChange, disabled };

  const clamp = (v) => Math.min(Math.max(v, 0), 100);
  const degrees = -135 + value * 2.7; // 0..100 maps to a 270 degree sweep

  const pointerAngle = (e) => {
    const r = knobRef.current.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    return (Math.atan2(x, -y) * 180) / Math.PI;
  };

  const onPointerDown = (e) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { angle: pointerAngle(e), value };
  };

  const onPointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag || disabled) return;
    const angle = pointerAngle(e);
    // Shortest turn since the last move, so crossing the bottom never jumps
    const delta = ((angle - drag.angle + 540) % 360) - 180;
    drag.angle = angle;
    drag.value = clamp(drag.value + delta / 2.7);
    onChange(Math.round(drag.value));
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const onKeyDown = (e) => {
    if (disabled) return;
    const next = {
      ArrowUp: value + 5, ArrowRight: value + 5,
      ArrowDown: value - 5, ArrowLeft: value - 5,
      Home: 0, End: 100,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onChange(clamp(next));
  };

  // Native listener so the page does not scroll while turning the knob
  useEffect(() => {
    const el = knobRef.current;
    const onWheel = (e) => {
      const { value, onChange, disabled } = latest.current;
      if (disabled || e.deltaY === 0) return;
      e.preventDefault();
      onChange(clamp(value + (e.deltaY < 0 ? 5 : -5)));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div
      ref={knobRef}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label="Volume"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-disabled={disabled}
      title={`Volume ${value}%`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      className={`relative h-12 w-12 shrink-0 touch-none select-none rounded-full border-2 border-black bg-gradient-to-b from-stone-100 to-stone-400 shadow-[0_4px_0_#000] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
        disabled ? "opacity-40" : "cursor-grab active:cursor-grabbing"
      }`}
    >
      <div className="absolute inset-0" style={{ transform: `rotate(${degrees}deg)` }}>
        <span className="absolute left-1/2 top-1 h-4 w-1 -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  );
}

export default function RetroTVPlayer({ videoId }) {
  const rootRef = useRef(null);
  const mountRef = useRef(null);
  const playerRef = useRef(null);
  const loopRef = useRef(true);

  const [ready, setReady] = useState(false);
  const [power, setPower] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(70);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loop, setLoop] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [isFull, setIsFull] = useState(false);
  const [inView, setInView] = useState(false);
  const userPausedRef = useRef(false);
  const userMutedRef = useRef(false);
  const blockedRef = useRef(false); // browser refused autoplay with sound

  // Is at least half of the screen visible?
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.intersectionRatio >= 0.5),
      { threshold: 0.5 }
    );
    observer.observe(mountRef.current);
    return () => observer.disconnect();
  }, []);

  const playMuted = () => {
    const player = playerRef.current;
    if (!player) return;
    blockedRef.current = !userMutedRef.current;
    player.mute();
    setMuted(true);
    player.playVideo();
  };

  const enableSound = () => {
    blockedRef.current = false;
    playerRef.current.unMute();
    setMuted(false);
    playerRef.current.playVideo();
  };

  // Play when in view, pause when scrolled away or powered off
  useEffect(() => {
    if (!ready) return;
    const player = playerRef.current;
    if (!inView || !power) {
      player.pauseVideo();
      return;
    }
    if (userPausedRef.current) return;
    if (userMutedRef.current) {
      playMuted();
      return;
    }
    enableSound();
    // If it did not start, fall back to muted playback
    const id = setTimeout(() => {
      const state = playerRef.current?.getPlayerState();
      if (state !== 1 && state !== 3 && !userPausedRef.current) playMuted();
    }, 1500);
    return () => clearTimeout(id);
  }, [ready, inView, power]);

  // Turn sound on at the first tap or key press anywhere on the page
  useEffect(() => {
    const onGesture = () => {
      if (blockedRef.current && !userPausedRef.current && inView && power) enableSound();
    };
    document.addEventListener("click", onGesture);
    document.addEventListener("keydown", onGesture);
    return () => {
      document.removeEventListener("click", onGesture);
      document.removeEventListener("keydown", onGesture);
    };
  }, [inView, power]);
  const [sidebar, setSidebar] = useState(false); // mobile only

  useEffect(() => {
    if (!sidebar) return;
    const onKey = (e) => e.key === "Escape" && setSidebar(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sidebar]);

  useEffect(() => {
    let cancelled = false;
    setReady(false);

    loadYouTubeAPI().then((YT) => {
      if (cancelled || !mountRef.current) return;
      // YouTube replaces this node, so create it outside React's control
      const node = document.createElement("div");
      mountRef.current.appendChild(node);

      playerRef.current = new YT.Player(node, {
        host: "https://www.youtube-nocookie.com",
        videoId,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 0, mute: 1, controls: 0, playsinline: 1,
          rel: 0, disablekb: 1,
        },
        events: {
          onAutoplayBlocked: () => playMuted(),
          onReady: ({ target }) => {
            target.setVolume(70);
            setDuration(target.getDuration());
            setReady(true);
          },
          onStateChange: ({ data, target }) => {
            setPlaying(data === YT.PlayerState.PLAYING);
            setDuration(target.getDuration());
            if (data === YT.PlayerState.ENDED && loopRef.current) {
              target.seekTo(0);
              target.playVideo();
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
      if (mountRef.current) mountRef.current.innerHTML = "";
    };
  }, [videoId]);

  useEffect(() => {
    if (!ready) return;
    const id = setInterval(
      () => setTime(playerRef.current?.getCurrentTime() || 0),
      500
    );
    return () => clearInterval(id);
  }, [ready]);

  useEffect(() => {
    const onChange = () => setIsFull(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const off = !ready || !power;

  const togglePlay = useCallback(() => {
    if (off) return;
    if (blockedRef.current) return enableSound(); // first tap gives sound
    userPausedRef.current = playing;
    playing ? playerRef.current.pauseVideo() : playerRef.current.playVideo();
  }, [off, playing]);

  const seek = (seconds) => {
    const t = Math.min(Math.max(seconds, 0), duration);
    playerRef.current.seekTo(t, true);
    setTime(t);
  };

  const stop = () => {
    userPausedRef.current = true;
    playerRef.current.pauseVideo();
    seek(0);
  };

  const toggleMute = () => {
    blockedRef.current = false;
    userMutedRef.current = !muted;
    if (muted) {
      playerRef.current.unMute();
      if (volume === 0) changeVolume(50);
    } else {
      playerRef.current.mute();
    }
    setMuted(!muted);
  };

  const changeVolume = (v) => {
    blockedRef.current = false;
    userMutedRef.current = v === 0;
    setVolume(v);
    playerRef.current.setVolume(v);
    v === 0 ? playerRef.current.mute() : playerRef.current.unMute();
    setMuted(v === 0);
  };

  const togglePower = () => {
    setPower(!power);
  };

  const toggleLoop = () => {
    loopRef.current = !loop;
    setLoop(!loop);
  };

  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    playerRef.current.setPlaybackRate(next);
    setSpeed(next);
  };

  const toggleFullscreen = () => {
    document.fullscreenElement
      ? document.exitFullscreen()
      : rootRef.current.requestFullscreen?.();
  };

  return (
    <div className="flex w-full lg:w-[62%] items-center justify-center p-2 md:p-8">
      <div ref={rootRef} className="flex w-full flex-col justify-center">
        {/* Cabinet: screen on the left, control panel on the right from md up */}
        <div className="rounded-2xl border-4 border-black bg-gradient-to-b from-[#8d857a] to-[#4b443c] p-2 shadow-[0_10px_0_#000] md:grid md:grid-cols-[minmax(0,1fr)_11rem] md:grid-rows-[auto_1fr] md:gap-x-3 md:p-4">
          {/* Screen */}
          <div className="rounded-3xl border-4 border-black bg-gradient-to-br from-stone-300 to-stone-600 p-1 md:p-3">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
              <style>{`.tv-mount iframe{position:absolute!important;top:0!important;left:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;border:0!important}`}</style>
              <div ref={mountRef} className="tv-mount absolute inset-0" />

              {/* Click the screen to play or pause; also blocks YouTube's own UI */}
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "Pause video" : "Play video"}
                className="absolute inset-0 z-10 cursor-pointer"
              />

              {/* CRT scanlines and vignette */}
              <div className="pointer-events-none absolute inset-0 z-20 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.22)_0px,rgba(0,0,0,0.22)_1px,transparent_1px,transparent_3px)] shadow-[inset_0_0_60px_rgba(0,0,0,0.8)]" />

              {/* Power-off screen */}
              <div
                className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black transition-transform duration-300 motion-reduce:transition-none ${
                  power ? "scale-y-0" : "scale-y-100"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-white/60 blur-[1px]" />
              </div>
            </div>
          </div>

          {/* Control deck */}
          <div className="mt-3 flex items-center gap-3 self-start rounded-xl border-4 border-black bg-[#2b2622] p-3 font-mono text-xs text-amber-100">
              <span>{fmt(time)}</span>
              <input
                type="range"
                min="0"
                max={duration || 0}
                step="1"
                value={time}
                disabled={off}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Seek"
                className="h-2 flex-1 cursor-pointer accent-amber-400"
              />
              <span>{fmt(duration)}</span>
          </div>

          <div className="mt-3 rounded-2xl border-4 border-black bg-[#2b2622] p-3 text-amber-100 md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:flex md:flex-col md:gap-3 md:p-2">
            {/* Speaker grille */}
            <div aria-hidden="true" className="hidden min-h-12 flex-1 rounded-lg border-2 border-black bg-[repeating-linear-gradient(0deg,#5a3a2c_0px,#5a3a2c_4px,#1c100b_4px,#1c100b_7px)] md:block" />

            {/* Mobile: quick play button and sidebar opener */}
            <div className="flex justify-center gap-3 pb-1 md:hidden">
              <TVButton label={playing ? "Pause" : "Play"} active={playing} disabled={off} onClick={togglePlay} className="flex-1">
                {playing ? <Pause size={20} /> : <Play size={20} />}
              </TVButton>
              <TVButton label="Open controls" aria-expanded={sidebar} onClick={() => setSidebar(true)} className="flex-1 gap-2">
                <SlidersHorizontal size={18} /> Controls
              </TVButton>
            </div>

            {sidebar && (
              <div aria-hidden="true" onClick={() => setSidebar(false)} className="fixed inset-0 z-40 bg-black/30 md:hidden" />
            )}

            {/* Sidebar on mobile, single row from md up */}
            <div
              className={`fixed inset-y-0 right-0 z-50 grid w-36 grid-cols-2 content-center justify-items-center gap-3 overflow-y-auto border-l-4 border-black bg-[#2b2622] p-3 text-amber-100 transition-all duration-300 motion-reduce:transition-none md:visible md:static md:z-auto md:w-full md:translate-x-0 md:grid-cols-3 md:gap-1.5 md:overflow-visible md:border-0 md:bg-transparent md:p-0 md:pb-1 ${
                sidebar ? "visible translate-x-0" : "invisible translate-x-full"
              }`}
            >
              <TVButton label="Close controls" onClick={() => setSidebar(false)} className="col-span-2 w-full md:hidden">
                <X size={18} />
              </TVButton>
              <TVButton label="Back 10 seconds" disabled={off} onClick={() => seek(time - 10)}>
                <RotateCcw size={18} />
              </TVButton>
              <TVButton label={playing ? "Pause" : "Play"} active={playing} disabled={off} onClick={togglePlay}>
                {playing ? <Pause size={18} /> : <Play size={18} />}
              </TVButton>
              <TVButton label="Stop" disabled={off} onClick={stop}>
                <Square size={18} />
              </TVButton>
              <TVButton label="Forward 10 seconds" disabled={off} onClick={() => seek(time + 10)}>
                <RotateCw size={18} />
              </TVButton>
              <TVButton label="Loop" active={loop} aria-pressed={loop} disabled={off} onClick={toggleLoop}>
                <Repeat size={18} />
              </TVButton>
              <TVButton label="Playback speed" disabled={off} onClick={cycleSpeed}>
                {speed}x
              </TVButton>
              <TVButton label={muted ? "Unmute" : "Mute"} disabled={off} onClick={toggleMute}>
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </TVButton>
              <div className="flex justify-center md:order-last md:col-span-3 md:py-1">
                <VolumeKnob value={muted ? 0 : volume} disabled={off} onChange={changeVolume} />
              </div>
              <TVButton label={isFull ? "Exit full screen" : "Full screen"} onClick={toggleFullscreen}>
                {isFull ? <Minimize size={18} /> : <Maximize size={18} />}
              </TVButton>
              <span
                aria-hidden="true"
                className={`h-3 w-3 self-center rounded-full md:order-last md:col-span-3 ${power ? "bg-red-500 shadow-[0_0_8px_#ef4444]" : "bg-red-950"}`}
              />
              <TVButton label={power ? "Turn TV off" : "Turn TV on"} disabled={!ready} onClick={togglePower}>
                <Power size={18} />
              </TVButton>
            </div>
          </div>
        </div>

        {/* Base */}
        <div aria-hidden="true" className="mx-3 mt-2 h-4 rounded-b-lg border-2 border-black bg-[#4a2a1a]" />
      </div>
    </div>
  );
}