"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { signIn } from "next-auth/react";
import MobileOtpVerification from "@/component/MobileOtpVerification";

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
  Mail,
  User,
  MapPin,
  ShieldCheck,
  BadgeCheck,
  Sparkles,
  Info,
  Ticket,
  PartyPopper,
  Copy,
  Check,
} from "lucide-react";

const RESUME_KEY = "membership:resume";
const RESUME_TTL = 2 * 60 * 1000; // 2 minutes
const WELCOME_DELAY = 3200; // ms before auto-continue to checkout

// =========================================
// STYLE TOKENS
// ink    #24112f   borders + hard shadows
// grape  #6b3fa0   brand purple
// lime   #C8F169   primary action
// pink   #FF8FD0   stickers
// cream  #FFF9EE   modal surface
// =========================================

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

function Header({
  icon: Icon,
  title,
  subtitle,
  sticker,
  confetti = false,
}) {
  return (
    <div className="relative shrink-0 overflow-hidden border-b-[3px] border-[#24112f] bg-[#6b3fa0] px-5 pb-6 pt-6 text-white sm:px-7">
      {/* playful background shapes */}
      <div className="pointer-events-none absolute -right-6 -top-10 h-32 w-32 rounded-full bg-[#9a6bd6]" />
      <div className="pointer-events-none absolute -bottom-12 right-20 h-24 w-24 rounded-full border-[3px] border-dashed border-white/30" />
      <div className="pointer-events-none absolute bottom-3 left-[58%] h-3 w-3 rotate-12 rounded-sm bg-[#C8F169]" />
      <div className="pointer-events-none absolute left-[46%] top-4 h-2.5 w-2.5 rounded-full bg-[#FF8FD0]" />

      {confetti &&
        CONFETTI.map((p, i) => (
          <span
            key={i}
            className="mb-confetti pointer-events-none absolute -top-3"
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
        <span className="mb-wiggle absolute bottom-4 right-4 inline-flex rotate-6 items-center gap-1 rounded-full border-2 border-[#24112f] bg-[#FF8FD0] px-3 py-1 text-xs font-extrabold text-[#24112f] shadow-[2px_2px_0_#24112f]">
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
// MAIN COMPONENT
// =========================================

export default function MembershipButton({
  planId = "charter-coach",
  planName = "Charter Coach",
  price = 14999,
  priceLabel = "₹14,999",
  priceNote = "Charter coach",
  buttonText = "Get Membership",
  className = "",
  session,
}) {
  const [mounted, setMounted] = useState(false);
  // "login" | "signup" | "welcome" | "checkout"
  const [activeModal, setActiveModal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [otpMobile, setOtpMobile] = useState("");
  const [signupFreePass, setSignupFreePass] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [charterTermsAccepted, setCharterTermsAccepted] = useState(false);
  const [freePass, setFreePass] = useState(null); // { code, status }
  const [copied, setCopied] = useState(false);
  const reloadTimer = useRef(null);

  const isCharterCoach = /charter[\s_-]*coach/i.test(`${planId} ${planName}`);

  const [login, setLogin] = useState({ mobile: "", password: "" });
  const [signup, setSignup] = useState({
    name: "",
    mobile: "",
    city: "", // text shown in the input
    password: "",
  });

  // City autocomplete
  const [signupCity, setSignupCity] = useState(null); // selected { id, city, state }
  const [cityResults, setCityResults] = useState([]);
  const [cityOpen, setCityOpen] = useState(false);
  const [cityLoading, setCityLoading] = useState(false);
  const [cityActive, setCityActive] = useState(-1);
  const [customer, setCustomer] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const sessionUser = session?.user;
  const sessionName = sessionUser?.name || "";
  const sessionRole = sessionUser?.role || "";

  // =========================================
  // HELPERS
  // =========================================

  function getCustomerFromSession(user) {
    const nameParts = (user?.name || "").trim().split(/\s+/).filter(Boolean);

    return {
      firstName: nameParts[0] || "",
      lastName: nameParts.slice(1).join(" ") || "",
      email: user?.email || "",
      phone: user?.mobile || "",
    };
  }

  function formatRole(role) {
    if (!role) return "";
    return String(role)
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function saveResumeFlag() {
    try {
      sessionStorage.setItem(
        RESUME_KEY,
        JSON.stringify({ planId, ts: Date.now() })
      );
    } catch {
      // ignore storage errors
    }
  }

  // =========================================
  // PORTAL MOUNTING + CLEANUP
  // =========================================

  useEffect(() => {
    setMounted(true);
    return () => {
      if (reloadTimer.current) clearTimeout(reloadTimer.current);
    };
  }, []);

  // =========================================
  // RESUME CHECKOUT AFTER LOGIN / SIGNUP REFRESH
  // =========================================

  useEffect(() => {
    if (!mounted || !sessionUser) return;

    try {
      const raw = sessionStorage.getItem(RESUME_KEY);
      if (!raw) return;

      const data = JSON.parse(raw);

      if (data.planId !== planId) return;

      sessionStorage.removeItem(RESUME_KEY);

      if (Date.now() - data.ts > RESUME_TTL) return;

      setCustomer(getCustomerFromSession(sessionUser));
      setCharterTermsAccepted(false);
      setError("");
      setActiveModal("checkout");
    } catch {
      // ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, sessionUser, planId]);

  // =========================================
  // KEEP CUSTOMER IN SYNC WHEN SESSION CHANGES
  // =========================================

  useEffect(() => {
    if (sessionUser) {
      const fromSession = getCustomerFromSession(sessionUser);
      setCustomer((prev) => ({
        firstName: prev.firstName || fromSession.firstName,
        lastName: prev.lastName || fromSession.lastName,
        email: prev.email || fromSession.email,
        phone: prev.phone || fromSession.phone,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionUser]);

  // =========================================
  // LOCK BACKGROUND SCROLL + ESCAPE
  // =========================================

  useEffect(() => {
    if (!activeModal) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(e) {
      if (e.key === "Escape" && !loading && activeModal !== "welcome") {
        setActiveModal(null);
        setError("");
        setNotice("");
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [activeModal, loading]);

  // =========================================
  // CITY SEARCH (debounced, calls /api/cities)
  // =========================================

  useEffect(() => {
    const q = signup.city.trim();

    // Already picked from the list, or not enough characters yet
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
    setSignupCity(null); // typing again clears the previous pick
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
      // close the list, not the whole modal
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
  // OPEN / CLOSE
  // =========================================

  function openMembershipModal() {
    setError("");
    setNotice("");
    setCharterTermsAccepted(false);

    if (sessionUser) {
      setCustomer(getCustomerFromSession(sessionUser));
      setActiveModal("checkout");
    } else {
      setActiveModal("login");
    }
  }

  function closeModal() {
    if (loading || activeModal === "welcome") return;
    setActiveModal(null);
    setError("");
    setNotice("");
  }

  function switchTab(tab) {
    if (loading) return;
    setError("");
    setNotice("");
    setActiveModal(tab);
  }

  // =========================================
  // INPUT HANDLERS
  // =========================================

  function updateSignup(e) {
    setSignup((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
    setNotice("");
  }

  function updateCustomer(e) {
    setCustomer((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  }

  // =========================================
  // OTP LOGIN
  // =========================================

  async function handleLogin(e) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setNotice("");

    if (!/^\d{10}$/.test(login.mobile)) {
      setError("Enter a valid 10 digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/user/check-mobile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: login.mobile }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to check this mobile number.");
      }

      if (!data.registered) {
        setError("This number is not registered with us. Please sign up first.");
        return;
      }

      setOtpMobile(login.mobile);
      setActiveModal("login-otp");
    } catch (err) {
      setError(err.message || "Unable to check this mobile number. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function completeOtpLogin({ mobile, verificationToken }) {
    setLoading(true);
    setError("");

    try {
      const result = await signIn("user-otp", {
        mobile: mobile || otpMobile,
        verificationToken,
        redirect: false,
        callbackUrl: "/dashboard",
      });

      if (result?.error || !result?.ok) {
        throw new Error("OTP verified, but login failed. Please request a new OTP.");
      }

      saveResumeFlag();
      window.location.reload();
    } catch (err) {
      console.error("Membership OTP login error:", err);
      setError(err.message || "Unable to login. Please try again.");
      setLoading(false);
    }
  }

  // =========================================
  // SIGNUP -> registration OTP -> account -> login OTP -> welcome
  // =========================================

  function continueToCheckout() {
    if (reloadTimer.current) clearTimeout(reloadTimer.current);
    window.location.reload();
  }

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

    // Check the mobile number before sending a registration OTP.
    // If it is already registered, keep the signup form open so the
    // user can edit the number or switch to login.
    setLoading(true);
    try {
      const checkResponse = await fetch("/api/auth/user/check-mobile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: signup.mobile }),
      });
      const checkData = await checkResponse.json().catch(() => ({}));

      if (!checkResponse.ok || !checkData.success) {
        throw new Error(checkData.message || "Unable to check this mobile number.");
      }

      if (checkData.registered) {
        setError("This mobile number is already registered. Edit the number below or log in with this number.");
        setLoading(false);
        requestAnimationFrame(() => document.getElementById("su-mobile")?.focus());
        return;
      }
    } catch (err) {
      setError(err.message || "Unable to check this mobile number. Please try again.");
      setLoading(false);
      return;
    }

    setLoading(false);

    if (!signupCity) {
      setError("Search and select your city from the list.");
      return;
    }

    if (signup.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setOtpMobile(signup.mobile);
    setLoading(false);
    setActiveModal("signup-otp");
  }

  async function createAccountAfterOtp({ verificationToken }) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/user/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: signup.name.trim(),
          mobile: signup.mobile,
          city: signupCity.city,
          state: signupCity.state,
          cityId: signupCity.id,
          password: signup.password,
          verificationToken,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to create your account.");
      }

      setSignupFreePass(data.freePass || null);
      setFreePass(data.freePass || null);
      setOtpMobile(signup.mobile);
      setNotice("Account created. Verify one more OTP to sign in securely.");
      setActiveModal("signup-login-otp");
    } catch (err) {
      console.error("Membership signup error:", err);
      setError(err.message || "Unable to create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function completeSignupLogin({ mobile, verificationToken }) {
    setLoading(true);
    setError("");

    try {
      const result = await signIn("user-otp", {
        mobile: mobile || signup.mobile,
        verificationToken,
        redirect: false,
        callbackUrl: "/dashboard",
      });

      if (result?.error || !result?.ok) {
        throw new Error("Your account was created, but sign-in failed. Please try again.");
      }

      saveResumeFlag();
      setFreePass(signupFreePass);
      setActiveModal("welcome");
      reloadTimer.current = setTimeout(() => {
        window.location.reload();
      }, WELCOME_DELAY);
    } catch (err) {
      console.error("Membership signup OTP login error:", err);
      setError(err.message || "Unable to sign in. Please try again.");
      setLoading(false);
    }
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
  // PAYMENT
  // =========================================

  async function handlePayment(e) {
    e.preventDefault();
    setError("");

    if (isCharterCoach && !charterTermsAccepted) {
      setError("Please accept the Charter Coach declaration before proceeding.");
      return;
    }

    if (!customer.firstName.trim()) {
      setError("Enter your first name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      setError("Enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(customer.phone)) {
      setError("Enter a valid 10 digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/payment/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": crypto.randomUUID(),
        },
        body: JSON.stringify({
          productId: planId,
          firstName: customer.firstName.trim(),
          lastName: customer.lastName.trim(),
          email: customer.email.trim(),
          phone: customer.phone.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to initiate payment.");
      }

      if (!data.checkoutUrl) {
        throw new Error("PayU checkout URL was not returned.");
      }

      window.location.assign(data.checkoutUrl);
    } catch (err) {
      console.error("Payment error:", err);
      setError(err.message || "Unable to process payment.");
      setLoading(false);
    }
  }

  // =========================================
  // UI
  // =========================================

  const togglePassword = () => setShowPassword((prev) => !prev);

  return (
    <>
      {/* MEMBERSHIP BUTTON */}

      <button
        type="button"
        onClick={openMembershipModal}
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[#24112f] bg-[#6b3fa0] px-6 py-3 text-sm font-extrabold text-white shadow-[4px_4px_0_#24112f] transition hover:-translate-y-0.5 hover:bg-[#5a3488] hover:shadow-[6px_6px_0_#24112f] active:translate-x-1 active:translate-y-1 active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b3fa0] focus-visible:ring-offset-2 ${className}`}
      >
        {buttonText}
        <ArrowRight size={16} strokeWidth={3} />
      </button>

      {/* PORTAL MODALS */}

      {mounted &&
        activeModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[2147483647] flex items-end justify-center bg-[#24112f]/75 font-sans backdrop-blur-sm sm:items-center sm:p-5"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <style>{`
              @keyframes mb-pop {
                0% { transform: scale(.88) translateY(24px); opacity: 0; }
                100% { transform: scale(1) translateY(0); opacity: 1; }
              }
              @keyframes mb-wiggle {
                0%, 100% { transform: rotate(6deg); }
                50% { transform: rotate(-3deg) scale(1.05); }
              }
              @keyframes mb-fall {
                0% { transform: translateY(-10px) rotate(0deg); opacity: 0; }
                15% { opacity: 1; }
                100% { transform: translateY(190px) rotate(300deg); opacity: 0; }
              }
              @keyframes mb-fill {
                from { width: 0%; }
                to { width: 100%; }
              }
              @keyframes mb-stamp {
                0% { transform: scale(2.2) rotate(-18deg); opacity: 0; }
                70% { transform: scale(.95) rotate(-6deg); opacity: 1; }
                100% { transform: scale(1) rotate(-6deg); opacity: 1; }
              }
              .mb-pop { animation: mb-pop .35s cubic-bezier(.2,.9,.3,1.2) both; }
              .mb-wiggle { animation: mb-wiggle 2.4s ease-in-out infinite; }
              .mb-confetti { animation: mb-fall 1.8s ease-in infinite; }
              .mb-fill { animation: mb-fill ${WELCOME_DELAY}ms linear forwards; }
              .mb-stamp { animation: mb-stamp .5s .35s cubic-bezier(.2,.9,.3,1.2) both; }
              @media (prefers-reduced-motion: reduce) {
                .mb-pop, .mb-wiggle, .mb-confetti, .mb-stamp { animation: none; }
                .mb-stamp { transform: rotate(-6deg); }
              }
            `}</style>

            <div
              role="dialog"
              aria-modal="true"
              aria-label={
                activeModal === "login"
                  ? "Login to continue"
                  : activeModal === "signup" || activeModal === "signup-otp" || activeModal === "signup-login-otp"
                  ? "Create your account"
                  : activeModal === "login-otp"
                  ? "Verify your mobile number"
                  : activeModal === "welcome"
                  ? "Welcome to Purple Community"
                  : "Complete your membership"
              }
              className="mb-pop relative flex max-h-[100dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border-[3px] border-b-0 border-[#24112f] bg-[#FFF9EE] text-[#24112f] sm:max-h-[92vh] sm:rounded-[28px] sm:border-b-[3px] sm:shadow-[10px_10px_0_#24112f]"
            >
              {/* CLOSE BUTTON */}

              {activeModal !== "welcome" && (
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

              {activeModal === "login" && (
                <>
                  <Header
                    icon={Crown}
                    title="Welcome back"
                    subtitle={`Login to continue with your ${planName}.`}
                  />

                  <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                    <Tabs active="login" onChange={switchTab} />

                    <form
                      id="membership-login-form"
                      onSubmit={handleLogin}
                      className="mt-5 space-y-4"
                    >
                      <div>
                        <label htmlFor="mb-mobile" className={labelClass}>
                          Mobile number
                        </label>
                        <div className="relative">
                          <Smartphone size={17} className={iconClass} />
                          <input
                            id="mb-mobile"
                            name="mobile"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            value={login.mobile}
                            onChange={(e) =>
                              setLogin((prev) => ({
                                ...prev,
                                mobile: e.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 10),
                              }))
                            }
                            placeholder="10 digit mobile number"
                            autoComplete="tel-national"
                            className={`${inputClass} pl-10`}
                            required
                          />
                        </div>
                      </div>

                      <p className="text-xs font-semibold text-[#24112f]/65">
                        We will send a one-time password to your mobile number.
                      </p>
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
                      form="membership-login-form"
                      disabled={loading}
                      className={primaryBtnClass}
                    >
                      {loading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Sending login OTP...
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

              {/* =================== LOGIN OTP =================== */}

              {activeModal === "login-otp" && (
                <>
                  <Header
                    icon={ShieldCheck}
                    title="Verify your mobile"
                    subtitle="Enter the 6-digit OTP sent to your mobile number."
                  />
                  <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                    <MobileOtpVerification
                      key={`membership-login-${otpMobile}`}
                      embedded
                      purpose="login"
                      mobile={otpMobile}
                      lockMobile
                      onVerified={completeOtpLogin}
                      onCancel={() => setActiveModal("login")}
                    />
                    <ErrorBox error={error} />
                  </div>
                </>
              )}

              {/* =================== SIGNUP OTP =================== */}

              {activeModal === "signup-otp" && (
                <>
                  <Header
                    icon={ShieldCheck}
                    title="Verify your number"
                    subtitle="Verify your mobile number to create your membership account."
                  />
                  <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                    <MobileOtpVerification
                      key={`membership-registration-${otpMobile}`}
                      embedded
                      purpose="registration"
                      mobile={otpMobile}
                      lockMobile
                      onVerified={createAccountAfterOtp}
                      onCancel={() => setActiveModal("signup")}
                    />
                    <ErrorBox error={error} />
                  </div>
                </>
              )}

              {/* =================== SIGNUP LOGIN OTP =================== */}

              {activeModal === "signup-login-otp" && (
                <>
                  <Header
                    icon={ShieldCheck}
                    title="Account created!"
                    subtitle="Verify one final OTP to sign in and continue to checkout."
                  />
                  <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                    <MobileOtpVerification
                      key={`membership-signup-login-${otpMobile}`}
                      embedded
                      purpose="login"
                      mobile={otpMobile}
                      lockMobile
                      onVerified={completeSignupLogin}
                      onCancel={() => {
                        setActiveModal("login");
                        setLogin({ mobile: otpMobile, password: "" });
                      }}
                    />
                    <ErrorBox error={error} />
                  </div>
                </>
              )}

              {/* =================== SIGNUP =================== */}

              {activeModal === "signup" && (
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
                      id="membership-signup-form"
                      onSubmit={handleSignup}
                      className="mt-5 space-y-4"
                    >
                      <div>
                        <label htmlFor="su-name" className={labelClass}>
                          Full name
                        </label>
                        <div className="relative">
                          <User size={17} className={iconClass} />
                          <input
                            id="su-name"
                            name="name"
                            value={signup.name}
                            onChange={updateSignup}
                            placeholder="Your full name"
                            autoComplete="name"
                            className={`${inputClass} pl-10`}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="su-mobile" className={labelClass}>
                          Mobile number
                        </label>
                        <div className="relative">
                          <Smartphone size={17} className={iconClass} />
                          <input
                            id="su-mobile"
                            name="mobile"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            value={signup.mobile}
                            onChange={(e) =>
                              setSignup((prev) => ({
                                ...prev,
                                mobile: e.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 10),
                              }))
                            }
                            placeholder="10 digit mobile number"
                            autoComplete="tel-national"
                            className={`${inputClass} pl-10`}
                            required
                          />
                        </div>
                      </div>
                      <p className="-mt-2 text-xs font-medium text-[#24112f]/60">
                        We’ll check whether this number is already registered before sending an OTP. If it is, you can edit it here.
                      </p>

                      <div className="relative">
                        <label htmlFor="su-city" className={labelClass}>
                          City
                        </label>
                        <div className="relative">
                          <MapPin size={17} className={iconClass} />
                          <input
                            id="su-city"
                            name="city"
                            value={signup.city}
                            onChange={handleCityInput}
                            onFocus={() =>
                              cityResults.length > 0 && setCityOpen(true)
                            }
                            onBlur={() => setCityOpen(false)}
                            onKeyDown={handleCityKeyDown}
                            placeholder="Start typing your city"
                            autoComplete="off"
                            role="combobox"
                            aria-expanded={cityOpen}
                            aria-controls="su-city-list"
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
                              id="su-city-list"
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
                                    <span className="font-bold">
                                      {item.city}
                                    </span>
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
                        <label htmlFor="su-password" className={labelClass}>
                          Password
                        </label>
                        <div className="relative">
                          <LockKeyhole size={17} className={iconClass} />
                          <input
                            id="su-password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            value={signup.password}
                            onChange={updateSignup}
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
                      form="membership-signup-form"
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

              {activeModal === "welcome" && (
                <>
                  <Header
                    icon={PartyPopper}
                    title="You're in!"
                    subtitle="Your account is ready and you're signed in."
                    confetti
                  />

                  <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                    {/* FREE PASS TICKET */}
                    <div className="relative rounded-2xl border-2 border-[#24112f] bg-[#FFD84D] p-4 shadow-[5px_5px_0_#24112f]">
                      {/* ticket notches */}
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

                        <span className="mb-stamp rounded-md border-2 border-[#24112f] bg-[#C8F169] px-2 py-0.5 text-[11px] font-extrabold">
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
                      Taking you to checkout for your {planName}...
                    </p>

                    <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-[#24112f] bg-white">
                      <div className="mb-fill h-full rounded-full bg-[#6b3fa0]" />
                    </div>
                  </div>

                  <div className={footerClass}>
                    <button
                      type="button"
                      onClick={continueToCheckout}
                      className={primaryBtnClass}
                    >
                      Continue to checkout
                      <ArrowRight size={17} strokeWidth={3} />
                    </button>
                  </div>
                </>
              )}

              {/* =================== CHECKOUT =================== */}

              {activeModal === "checkout" && (
                <>
                  <Header
                    icon={CheckCircle2}
                    title="Complete your membership"
                    subtitle="One last step to join."
                  />

                  <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                    {/* SIGNED IN AS (from session) */}

                    {sessionUser && (
                      <div className="flex items-center gap-3 rounded-2xl border-2 border-[#24112f] bg-white px-3.5 py-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#24112f] bg-[#FF8FD0] text-sm font-extrabold text-[#24112f]">
                          {(sessionName.trim()[0] || "U").toUpperCase()}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-bold text-[#6b3fa0]">
                            Signed in as
                          </p>
                          <p className="truncate text-sm font-extrabold">
                            {sessionName || "Member"}
                          </p>
                        </div>

                        {sessionRole && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-[#24112f] bg-[#C8F169] px-2.5 py-1 text-[11px] font-extrabold">
                            <BadgeCheck size={13} />
                            {formatRole(sessionRole)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* SELECTED PLAN */}

                    <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-[#24112f] bg-[#EDE5F5] px-4 py-4 shadow-[4px_4px_0_#24112f]">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 -rotate-6 items-center justify-center rounded-xl border-2 border-[#24112f] bg-[#FFD84D] text-[#24112f]">
                          <Crown size={20} strokeWidth={2.5} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold">
                            {planName}
                          </p>
                          <p className="text-[11px] font-semibold leading-tight text-[#24112f]/65">
                            {priceNote}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 text-xl font-extrabold text-[#6b3fa0]">
                        {priceLabel}
                      </span>
                    </div>

                    {/* CUSTOMER FORM */}

                    <form
                      id="membership-checkout-form"
                      onSubmit={handlePayment}
                      className="mt-5 space-y-3"
                    >
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="mb-first" className={labelClass}>
                            First name
                          </label>
                          <div className="relative">
                            <User size={16} className={iconClass} />
                            <input
                              id="mb-first"
                              name="firstName"
                              value={customer.firstName}
                              onChange={updateCustomer}
                              className={`${inputClass} pl-9`}
                              placeholder="First name"
                              autoComplete="given-name"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="mb-last" className={labelClass}>
                            Last name
                          </label>
                          <input
                            id="mb-last"
                            name="lastName"
                            value={customer.lastName}
                            onChange={updateCustomer}
                            className={inputClass}
                            placeholder="Last name"
                            autoComplete="family-name"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="mb-email" className={labelClass}>
                          Email address
                        </label>
                        <div className="relative">
                          <Mail size={16} className={iconClass} />
                          <input
                            id="mb-email"
                            name="email"
                            type="email"
                            value={customer.email}
                            onChange={updateCustomer}
                            className={`${inputClass} pl-10`}
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="mb-phone" className={labelClass}>
                          Mobile number
                        </label>
                        <div className="relative">
                          <Smartphone size={16} className={iconClass} />
                          <input
                            id="mb-phone"
                            name="phone"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            value={customer.phone}
                            onChange={(e) =>
                              setCustomer((prev) => ({
                                ...prev,
                                phone: e.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 10),
                              }))
                            }
                            className={`${inputClass} pl-10`}
                            placeholder="10 digit mobile number"
                            autoComplete="tel-national"
                            required
                          />
                        </div>
                      </div>
                    </form>
                  </div>

                  {/* STICKY PAY BAR */}

                  <div className={footerClass}>
                    {isCharterCoach && (
                      <label className="mb-4 flex cursor-pointer items-start gap-3 rounded-xl border-2 border-[#24112f] bg-[#F7F3FB] p-3.5 transition hover:bg-[#EDE5F5]">
                        <input
                          type="checkbox"
                          checked={charterTermsAccepted}
                          onChange={(e) =>
                            setCharterTermsAccepted(e.target.checked)
                          }
                          disabled={loading}
                          className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#6b3fa0]"
                        />

                        <span className="text-xs leading-relaxed text-[#24112f]/80">
                          I confirm that I have received, read, understood, and
                          fulfilled all the terms and conditions required to
                          become a{" "}
                          <strong className="font-extrabold text-[#24112f]">
                            Charter Coach
                          </strong>
                          . By ticking this checkbox, I acknowledge and agree
                          to the{" "}
                          <a
                            href="/charter-coach-terms"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-[#6b3fa0] underline hover:no-underline"
                          >
                            Charter Coach membership terms and conditions
                          </a>
                          .
                        </span>
                      </label>
                    )}

                    <ErrorBox error={error} />

                    <button
                      type="submit"
                      form="membership-checkout-form"
                      disabled={
                        loading || (isCharterCoach && !charterTermsAccepted)
                      }
                      className={primaryBtnClass}
                    >
                      {loading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Connecting to PayU...
                        </>
                      ) : (
                        <>
                          Pay {priceLabel}
                          <LockKeyhole size={17} strokeWidth={2.5} />
                        </>
                      )}
                    </button>

                    <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[11px] font-semibold text-[#24112f]/65">
                      <ShieldCheck size={13} className="text-[#6b3fa0]" />
                      Secure payment powered by PayU.
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}