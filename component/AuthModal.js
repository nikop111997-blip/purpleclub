"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { signIn } from "next-auth/react";

import {
  X,
  LockKeyhole,
  Smartphone,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  Crown,
  CheckCircle2,
  User,
  MapPin,
  Sparkles,
  Info,
  Ticket,
  PartyPopper,
  Copy,
  Check,
} from "lucide-react";

const RESUME_KEY = "auth:resume";
const RESUME_TTL = 2 * 60 * 1000; // 2 minutes
const WELCOME_DELAY = 3200; // ms before auto-continue after signup

// ink #24112f · grape #6b3fa0 · lime #C8F169 · pink #FF8FD0 · cream #FFF9EE

const inputClass =
  "h-12 w-full rounded-xl border-2 border-[#24112f] bg-white px-3.5 text-base font-medium text-[#24112f] outline-none transition placeholder:font-normal placeholder:text-[#24112f]/35 focus:-translate-y-0.5 focus:shadow-[3px_3px_0_#6b3fa0] sm:text-sm";

const labelClass = "mb-1.5 block text-xs font-bold text-[#24112f]";

const iconClass =
  "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6b3fa0]";

const primaryBtnClass =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-[#24112f] bg-[#C8F169] px-5 py-3 text-sm font-extrabold text-[#24112f] shadow-[4px_4px_0_#24112f] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#24112f] active:translate-x-1 active:translate-y-1 active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b3fa0] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:translate-y-0";

const footerClass =
  "shrink-0 border-t-2 border-dashed border-[#24112f]/25 bg-[#FFF9EE] px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:py-5";

const CONFETTI = [
  { l: "6%", c: "#C8F169", d: "0s", s: 10, r: "2px" },
  { l: "16%", c: "#FF8FD0", d: "0.4s", s: 8, r: "999px" },
  { l: "27%", c: "#FFFFFF", d: "0.15s", s: 9, r: "2px" },
  { l: "38%", c: "#FFD84D", d: "0.7s", s: 10, r: "999px" },
  { l: "49%", c: "#C8F169", d: "0.3s", s: 8, r: "2px" },
  { l: "60%", c: "#FF8FD0", d: "0.9s", s: 11, r: "2px" },
  { l: "71%", c: "#FFFFFF", d: "0.55s", s: 8, r: "999px" },
  { l: "82%", c: "#FFD84D", d: "0.1s", s: 10, r: "2px" },
  { l: "92%", c: "#C8F169", d: "0.8s", s: 9, r: "999px" },
];

// =========================================
// SMALL UI PIECES (module level so they never remount)
// =========================================

function Header({ icon: Icon, title, subtitle, sticker, confetti = false }) {
  return (
    <div className="relative shrink-0 overflow-hidden border-b-[3px] border-[#24112f] bg-[#6b3fa0] px-5 pb-6 pt-6 text-white sm:px-7">
      <div className="pointer-events-none absolute -right-6 -top-10 h-32 w-32 rounded-full bg-[#9a6bd6]" />
      <div className="pointer-events-none absolute -bottom-12 right-20 h-24 w-24 rounded-full border-[3px] border-dashed border-white/30" />
      <div className="pointer-events-none absolute bottom-3 left-[58%] h-3 w-3 rotate-12 rounded-sm bg-[#C8F169]" />
      <div className="pointer-events-none absolute left-[46%] top-4 h-2.5 w-2.5 rounded-full bg-[#FF8FD0]" />

      {confetti &&
        CONFETTI.map((p, i) => (
          <span
            key={i}
            className="am-confetti pointer-events-none absolute -top-3"
            style={{
              left: p.l,
              width: p.s,
              height: p.s,
              background: p.c,
              borderRadius: p.r,
              animationDelay: p.d,
            }}
          />
        ))}

      <div className="relative flex items-center gap-3 pr-10">
        <span className="flex h-12 w-12 shrink-0 -rotate-6 items-center justify-center rounded-2xl border-2 border-[#24112f] bg-[#C8F169] text-[#24112f] shadow-[3px_3px_0_#24112f]">
          <Icon size={24} strokeWidth={2.5} />
        </span>

        <h2 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-[1.7rem]">
          {title}
        </h2>
      </div>

      {subtitle && (
        <p className="relative mt-3 max-w-[85%] text-sm leading-relaxed text-white/85">
          {subtitle}
        </p>
      )}

      {sticker && (
        <span className="am-wiggle absolute bottom-4 right-4 inline-flex rotate-6 items-center gap-1 rounded-full border-2 border-[#24112f] bg-[#FF8FD0] px-3 py-1 text-xs font-extrabold text-[#24112f] shadow-[2px_2px_0_#24112f]">
          <Ticket size={13} strokeWidth={2.5} />
          {sticker}
        </span>
      )}
    </div>
  );
}

function Tabs({ active, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-1.5 rounded-full border-2 border-[#24112f] bg-white p-1 text-sm font-extrabold">
      {[
        { id: "login", label: "Login" },
        { id: "signup", label: "Sign up" },
      ].map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`rounded-full py-2 transition ${
            active === tab.id
              ? "bg-[#24112f] text-[#C8F169]"
              : "text-[#24112f]/60 hover:bg-[#F1EAF8] hover:text-[#6b3fa0]"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function ErrorBox({ error }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="mb-3 rounded-xl border-2 border-[#24112f] bg-[#FFD6D6] px-3 py-2 text-xs font-semibold text-[#7a1020]"
    >
      {error}
    </div>
  );
}

function NoticeBox({ notice }) {
  if (!notice) return null;
  return (
    <div
      role="status"
      className="mb-3 flex items-start gap-2 rounded-xl border-2 border-[#24112f] bg-[#E9F9B8] px-3 py-2 text-xs font-semibold text-[#24112f]"
    >
      <Info size={14} className="mt-0.5 shrink-0" />
      {notice}
    </div>
  );
}

function PasswordToggle({ shown, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#24112f]/50 transition hover:text-[#6b3fa0]"
      aria-label={shown ? "Hide password" : "Show password"}
    >
      {shown ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );
}

function PasswordStrength({ password }) {
  if (!password) return null;

  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length < 8) score = Math.min(score, 1);

  const labels = ["Too short", "Weak", "Okay", "Good", "Strong"];
  const colors = ["#FF8FD0", "#FF8FD0", "#FFD84D", "#C8F169", "#C8F169"];

  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="flex flex-1 gap-1">
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            className="h-2 flex-1 rounded-full border border-[#24112f] transition-colors"
            style={{ background: n <= score ? colors[score] : "#fff" }}
          />
        ))}
      </div>
      <span className="w-14 text-right text-[11px] font-bold text-[#24112f]/70">
        {password.length < 8 ? `${password.length}/8` : labels[score]}
      </span>
    </div>
  );
}

// =========================================
// AUTH MODAL
//
// Controlled login + signup popup.
//
//   open        boolean   show / hide
//   onClose     fn        called when the person closes it
//   session     object    the same session you pass to MembershipButton
//   resumeKey   string    unique per trigger, e.g. "notify-purple"
//   onResume    fn        called after login/signup reloads the page,
//                         once the session has arrived (do your action here)
//   title       string    optional login heading
//   subtitle    string    optional login subtitle
//   welcomeText string    optional line on the post-signup screen
//
// IMPORTANT: render it unconditionally (not inside {open && ...}) so it
// can fire onResume after the reload.
// =========================================

export default function AuthModal({
  open = false,
  onClose,
  session,
  resumeKey = "auth",
  onResume,
  title = "Welcome back",
  subtitle = "Login to continue.",
  welcomeText = "Taking you back...",
}) {
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState("login"); // "login" | "signup" | "welcome"
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [login, setLogin] = useState({ mobile: "", password: "" });
  const [signup, setSignup] = useState({
    name: "",
    mobile: "",
    city: "",
    password: "",
  });

  const [signupCity, setSignupCity] = useState(null);
  const [cityResults, setCityResults] = useState([]);
  const [cityOpen, setCityOpen] = useState(false);
  const [cityLoading, setCityLoading] = useState(false);
  const [cityActive, setCityActive] = useState(-1);

  const [freePass, setFreePass] = useState(null);
  const [copied, setCopied] = useState(false);

  const reloadTimer = useRef(null);
  const onResumeRef = useRef(onResume);
  const sessionUser = session?.user;

  useEffect(() => {
    onResumeRef.current = onResume;
  }, [onResume]);

  // =========================================
  // MOUNT + CLEANUP
  // =========================================

  useEffect(() => {
    setMounted(true);
    return () => {
      if (reloadTimer.current) clearTimeout(reloadTimer.current);
    };
  }, []);

  // Always start on the login tab when it opens
  useEffect(() => {
    if (open) {
      setView("login");
      setError("");
      setNotice("");
    }
  }, [open]);

  // =========================================
  // RESUME AFTER LOGIN / SIGNUP RELOAD
  // =========================================

  useEffect(() => {
    if (!mounted || !sessionUser) return;

    try {
      const raw = sessionStorage.getItem(RESUME_KEY);
      if (!raw) return;

      const data = JSON.parse(raw);

      // Only the trigger that started the login resumes
      if (data.key !== resumeKey) return;

      sessionStorage.removeItem(RESUME_KEY);

      if (Date.now() - data.ts > RESUME_TTL) return;

      onResumeRef.current?.();
    } catch {
      // ignore storage errors
    }
  }, [mounted, sessionUser, resumeKey]);

  // =========================================
  // SCROLL LOCK + ESCAPE
  // =========================================

  const locked = loading || view === "welcome";

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(e) {
      if (e.key === "Escape" && !locked) onClose?.();
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open, locked, onClose]);

  // =========================================
  // CITY SEARCH (debounced, calls /api/cities)
  // =========================================

  useEffect(() => {
    const q = signup.city.trim();

    if (signupCity || q.length < 2) {
      setCityResults([]);
      setCityLoading(false);
      return;
    }

    const controller = new AbortController();
    setCityLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/cities?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        const data = await res.json();

        setCityResults(data.success ? data.cities : []);
        setCityActive(-1);
        setCityOpen(true);
      } catch (err) {
        if (err.name !== "AbortError") {
          setCityResults([]);
          setCityOpen(true);
        }
      } finally {
        if (!controller.signal.aborted) setCityLoading(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [signup.city, signupCity]);

  function handleCityInput(e) {
    setSignup((prev) => ({ ...prev, city: e.target.value }));
    setSignupCity(null);
    setCityOpen(true);
    setError("");
    setNotice("");
  }

  function selectCity(item) {
    setSignup((prev) => ({
      ...prev,
      city: item.state ? `${item.city}, ${item.state}` : item.city,
    }));
    setSignupCity(item);
    setCityResults([]);
    setCityOpen(false);
    setCityActive(-1);
    setError("");
  }

  function handleCityKeyDown(e) {
    if (e.key === "Escape" && cityOpen) {
      e.stopPropagation();
      setCityOpen(false);
      return;
    }

    if (!cityOpen || cityResults.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCityActive((i) => (i + 1) % cityResults.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCityActive((i) => (i <= 0 ? cityResults.length - 1 : i - 1));
    } else if (e.key === "Enter" && cityActive >= 0) {
      e.preventDefault();
      selectCity(cityResults[cityActive]);
    }
  }

  // =========================================
  // HELPERS
  // =========================================

  function saveResumeFlag() {
    try {
      sessionStorage.setItem(
        RESUME_KEY,
        JSON.stringify({ key: resumeKey, ts: Date.now() })
      );
    } catch {
      // ignore storage errors
    }
  }

  function closeModal() {
    if (locked) return;
    setError("");
    setNotice("");
    onClose?.();
  }

  function switchTab(tab) {
    if (loading) return;
    setError("");
    setNotice("");
    setView(tab);
  }

  function continueNow() {
    if (reloadTimer.current) clearTimeout(reloadTimer.current);
    window.location.reload();
  }

  async function copyPassCode() {
    if (!freePass?.code) return;
    try {
      await navigator.clipboard.writeText(freePass.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  // =========================================
  // LOGIN
  // =========================================

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!/^\d{10}$/.test(login.mobile)) {
      setError("Enter a valid 10 digit mobile number.");
      return;
    }

    if (!login.password) {
      setError("Enter your password.");
      return;
    }

    setLoading(true);

    try {
      const result = await signIn("user-credentials", {
        mobile: login.mobile,
        password: login.password,
        redirect: false,
      });

      if (result?.error || result?.ok === false) {
        setError("Invalid mobile number or password.");
        setLoading(false);
        return;
      }

      saveResumeFlag();

      // Keep loading = true while the page refreshes
      window.location.reload();
    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to login. Please try again.");
      setLoading(false);
    }
  }

  // =========================================
  // SIGNUP -> auto login -> welcome -> reload
  // =========================================

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    const name = signup.name.trim();

    if (name.length < 2) {
      setError("Enter your full name.");
      return;
    }

    if (!/^\d{10}$/.test(signup.mobile)) {
      setError("Enter a valid 10 digit mobile number.");
      return;
    }

    if (!signupCity) {
      setError("Search and select your city from the list.");
      return;
    }

    if (signup.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      // 1. Create the account (same endpoint as MembershipButton)
      const response = await fetch("/api/auth/user/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          mobile: signup.mobile,
          city: signupCity.city,
          state: signupCity.state,
          cityId: signupCity.id,
          password: signup.password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        setError(data.message || "Unable to create your account.");
        setLoading(false);
        return;
      }

      // 2. Log the new member in right away
      const result = await signIn("user-credentials", {
        mobile: signup.mobile,
        password: signup.password,
        redirect: false,
      });

      if (result?.error || result?.ok === false) {
        // Account exists, only the auto-login failed
        setLogin({ mobile: signup.mobile, password: "" });
        setNotice("Account created! Login to continue.");
        setView("login");
        setLoading(false);
        return;
      }

      // 3. Celebrate, then reload so the session reaches the page
      saveResumeFlag();
      setFreePass(data.freePass || null);
      setView("welcome");

      reloadTimer.current = setTimeout(() => {
        window.location.reload();
      }, WELCOME_DELAY);
    } catch (err) {
      console.error("Signup error:", err);
      setError("Unable to create your account. Please try again.");
      setLoading(false);
    }
  }

  // =========================================
  // UI
  // =========================================

  const togglePassword = () => setShowPassword((prev) => !prev);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[2147483647] flex items-end justify-center bg-[#24112f]/75 font-sans backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <style>{`
        @keyframes am-pop {
          0% { transform: scale(.88) translateY(24px); opacity: 0; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes am-wiggle {
          0%, 100% { transform: rotate(6deg); }
          50% { transform: rotate(-3deg) scale(1.05); }
        }
        @keyframes am-fall {
          0% { transform: translateY(-10px) rotate(0deg); opacity: 0; }
          15% { opacity: 1; }
          100% { transform: translateY(190px) rotate(300deg); opacity: 0; }
        }
        @keyframes am-fill {
          from { width: 0%; }
          to { width: 100%; }
        }
        @keyframes am-stamp {
          0% { transform: scale(2.2) rotate(-18deg); opacity: 0; }
          70% { transform: scale(.95) rotate(-6deg); opacity: 1; }
          100% { transform: scale(1) rotate(-6deg); opacity: 1; }
        }
        .am-pop { animation: am-pop .35s cubic-bezier(.2,.9,.3,1.2) both; }
        .am-wiggle { animation: am-wiggle 2.4s ease-in-out infinite; }
        .am-confetti { animation: am-fall 1.8s ease-in infinite; }
        .am-fill { animation: am-fill ${WELCOME_DELAY}ms linear forwards; }
        .am-stamp { animation: am-stamp .5s .35s cubic-bezier(.2,.9,.3,1.2) both; }
        @media (prefers-reduced-motion: reduce) {
          .am-pop, .am-wiggle, .am-confetti, .am-stamp { animation: none; }
          .am-stamp { transform: rotate(-6deg); }
        }
      `}</style>

      <div
        role="dialog"
        aria-modal="true"
        aria-label={
          view === "login"
            ? "Login to continue"
            : view === "signup"
            ? "Create your account"
            : "Welcome to Purple Community"
        }
        className="am-pop relative flex max-h-[100dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border-[3px] border-b-0 border-[#24112f] bg-[#FFF9EE] text-[#24112f] sm:max-h-[92vh] sm:rounded-[28px] sm:border-b-[3px] sm:shadow-[10px_10px_0_#24112f]"
      >
        {view !== "welcome" && (
          <button
            type="button"
            onClick={closeModal}
            disabled={loading}
            className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#24112f] bg-white text-[#24112f] shadow-[2px_2px_0_#24112f] transition hover:rotate-90 hover:bg-[#FF8FD0] disabled:opacity-40 sm:right-4 sm:top-4"
            aria-label="Close popup"
          >
            <X size={17} strokeWidth={3} />
          </button>
        )}

        {/* =================== LOGIN =================== */}

        {view === "login" && (
          <>
            <Header icon={Crown} title={title} subtitle={subtitle} />

            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              <Tabs active="login" onChange={switchTab} />

              <form
                id="auth-login-form"
                onSubmit={handleLogin}
                className="mt-5 space-y-4"
              >
                <div>
                  <label htmlFor="am-mobile" className={labelClass}>
                    Mobile number
                  </label>
                  <div className="relative">
                    <Smartphone size={17} className={iconClass} />
                    <input
                      id="am-mobile"
                      name="mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={login.mobile}
                      onChange={(e) => {
                        setLogin((prev) => ({
                          ...prev,
                          mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
                        }));
                        setError("");
                      }}
                      placeholder="10 digit mobile number"
                      autoComplete="tel-national"
                      className={`${inputClass} pl-10`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="am-password" className={labelClass}>
                    Password
                  </label>
                  <div className="relative">
                    <LockKeyhole size={17} className={iconClass} />
                    <input
                      id="am-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={login.password}
                      onChange={(e) => {
                        setLogin((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }));
                        setError("");
                      }}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className={`${inputClass} pl-10 pr-11`}
                      required
                    />
                    <PasswordToggle
                      shown={showPassword}
                      onToggle={togglePassword}
                    />
                  </div>
                </div>
              </form>

              <button
                type="button"
                onClick={() => switchTab("signup")}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#24112f]/50 bg-[#F7F3FB] px-3 py-3 text-xs font-bold text-[#24112f] transition hover:border-[#24112f] hover:bg-[#FFE6F5]"
              >
                <Ticket size={15} className="text-[#6b3fa0]" />
                New here? Sign up and get a free guest pass
              </button>
            </div>

            <div className={footerClass}>
              <NoticeBox notice={notice} />
              <ErrorBox error={error} />

              <button
                type="submit"
                form="auth-login-form"
                disabled={loading}
                className={primaryBtnClass}
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Signing you in...
                  </>
                ) : (
                  <>
                    Login &amp; continue
                    <ArrowRight size={17} strokeWidth={3} />
                  </>
                )}
              </button>
            </div>
          </>
        )}

        {/* =================== SIGNUP =================== */}

        {view === "signup" && (
          <>
            <Header
              icon={Sparkles}
              title="Join the community"
              subtitle="A few quick details and you're in."
              sticker="1 free pass"
            />

            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              <Tabs active="signup" onChange={switchTab} />

              <form
                id="auth-signup-form"
                onSubmit={handleSignup}
                className="mt-5 space-y-4"
              >
                <div>
                  <label htmlFor="as-name" className={labelClass}>
                    Full name
                  </label>
                  <div className="relative">
                    <User size={17} className={iconClass} />
                    <input
                      id="as-name"
                      name="name"
                      value={signup.name}
                      onChange={(e) => {
                        setSignup((prev) => ({ ...prev, name: e.target.value }));
                        setError("");
                      }}
                      placeholder="Your full name"
                      autoComplete="name"
                      className={`${inputClass} pl-10`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="as-mobile" className={labelClass}>
                    Mobile number
                  </label>
                  <div className="relative">
                    <Smartphone size={17} className={iconClass} />
                    <input
                      id="as-mobile"
                      name="mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={signup.mobile}
                      onChange={(e) => {
                        setSignup((prev) => ({
                          ...prev,
                          mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
                        }));
                        setError("");
                      }}
                      placeholder="10 digit mobile number"
                      autoComplete="tel-national"
                      className={`${inputClass} pl-10`}
                      required
                    />
                  </div>
                </div>

                <div className="relative">
                  <label htmlFor="as-city" className={labelClass}>
                    City
                  </label>
                  <div className="relative">
                    <MapPin size={17} className={iconClass} />
                    <input
                      id="as-city"
                      name="city"
                      value={signup.city}
                      onChange={handleCityInput}
                      onFocus={() => cityResults.length > 0 && setCityOpen(true)}
                      onBlur={() => setCityOpen(false)}
                      onKeyDown={handleCityKeyDown}
                      placeholder="Start typing your city"
                      autoComplete="off"
                      role="combobox"
                      aria-expanded={cityOpen}
                      aria-controls="as-city-list"
                      aria-autocomplete="list"
                      className={`${inputClass} pl-10 pr-11 ${
                        signupCity ? "bg-[#E9F9B8]" : ""
                      }`}
                      required
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2">
                      {cityLoading ? (
                        <Loader2
                          size={17}
                          className="animate-spin text-[#6b3fa0]"
                        />
                      ) : signupCity ? (
                        <CheckCircle2 size={18} className="text-[#24112f]" />
                      ) : null}
                    </span>
                  </div>

                  {cityOpen &&
                    !signupCity &&
                    !cityLoading &&
                    signup.city.trim().length >= 2 && (
                      <ul
                        id="as-city-list"
                        role="listbox"
                        className="absolute left-0 right-0 top-full z-30 mt-2 max-h-52 overflow-y-auto rounded-xl border-2 border-[#24112f] bg-white shadow-[4px_4px_0_#24112f]"
                      >
                        {cityResults.length === 0 ? (
                          <li className="px-3.5 py-3 text-xs font-semibold text-[#24112f]/60">
                            No city found. Try another spelling.
                          </li>
                        ) : (
                          cityResults.map((item, i) => (
                            <li
                              key={item.id}
                              role="option"
                              aria-selected={i === cityActive}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                selectCity(item);
                              }}
                              onMouseEnter={() => setCityActive(i)}
                              className={`flex cursor-pointer items-center gap-2 px-3.5 py-2.5 text-sm ${
                                i === cityActive
                                  ? "bg-[#C8F169]"
                                  : "hover:bg-[#F7F3FB]"
                              }`}
                            >
                              <MapPin
                                size={14}
                                className="shrink-0 text-[#6b3fa0]"
                              />
                              <span className="font-bold">{item.city}</span>
                              {item.state && (
                                <span className="text-xs text-[#24112f]/60">
                                  {item.state}
                                </span>
                              )}
                            </li>
                          ))
                        )}
                      </ul>
                    )}
                </div>

                <div>
                  <label htmlFor="as-password" className={labelClass}>
                    Password
                  </label>
                  <div className="relative">
                    <LockKeyhole size={17} className={iconClass} />
                    <input
                      id="as-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={signup.password}
                      onChange={(e) => {
                        setSignup((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }));
                        setError("");
                      }}
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      className={`${inputClass} pl-10 pr-11`}
                      required
                    />
                    <PasswordToggle
                      shown={showPassword}
                      onToggle={togglePassword}
                    />
                  </div>
                  <PasswordStrength password={signup.password} />
                </div>
              </form>

              <p className="mt-5 text-center text-xs text-[#24112f]/70">
                Already a member?{" "}
                <button
                  type="button"
                  onClick={() => switchTab("login")}
                  className="font-extrabold text-[#6b3fa0] underline decoration-2 underline-offset-2 hover:no-underline"
                >
                  Login
                </button>
              </p>
            </div>

            <div className={footerClass}>
              <ErrorBox error={error} />

              <button
                type="submit"
                form="auth-signup-form"
                disabled={loading}
                className={primaryBtnClass}
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating your account...
                  </>
                ) : (
                  <>
                    Create account &amp; claim pass
                    <ArrowRight size={17} strokeWidth={3} />
                  </>
                )}
              </button>
            </div>
          </>
        )}

        {/* =================== WELCOME (after signup) =================== */}

        {view === "welcome" && (
          <>
            <Header
              icon={PartyPopper}
              title="You're in!"
              subtitle="Your account is ready and you're signed in."
              confetti
            />

            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              <div className="relative rounded-2xl border-2 border-[#24112f] bg-[#FFD84D] p-4 shadow-[5px_5px_0_#24112f]">
                <span className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-2 border-[#24112f] bg-[#FFF9EE]" />
                <span className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-2 border-[#24112f] bg-[#FFF9EE]" />

                <div className="flex items-center justify-between gap-3 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#24112f] bg-white">
                      <Ticket size={18} className="text-[#6b3fa0]" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold leading-tight">
                        Free guest pass
                      </p>
                      <p className="text-[11px] font-semibold text-[#24112f]/70">
                        Bring a friend to any event
                      </p>
                    </div>
                  </div>

                  <span className="am-stamp rounded-md border-2 border-[#24112f] bg-[#C8F169] px-2 py-0.5 text-[11px] font-extrabold">
                    {freePass?.status === "AVAILABLE"
                      ? "Available"
                      : freePass?.status || "Added"}
                  </span>
                </div>

                <div className="border-t-2 border-dashed border-[#24112f]/50 pt-3">
                  <p className="text-[11px] font-bold text-[#24112f]/70">
                    Pass code
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <code className="min-w-0 truncate text-sm font-extrabold tracking-wide">
                      {freePass?.code || "Saved to your account"}
                    </code>

                    {freePass?.code && (
                      <button
                        type="button"
                        onClick={copyPassCode}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-[#24112f] bg-white px-2.5 py-1 text-[11px] font-extrabold transition hover:bg-[#FF8FD0]"
                      >
                        {copied ? (
                          <Check size={12} strokeWidth={3} />
                        ) : (
                          <Copy size={12} strokeWidth={3} />
                        )}
                        {copied ? "Copied" : "Copy"}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <p className="mt-5 text-center text-sm font-semibold">
                {welcomeText}
              </p>

              <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-[#24112f] bg-white">
                <div className="am-fill h-full rounded-full bg-[#6b3fa0]" />
              </div>
            </div>

            <div className={footerClass}>
              <button
                type="button"
                onClick={continueNow}
                className={primaryBtnClass}
              >
                Continue
                <ArrowRight size={17} strokeWidth={3} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}