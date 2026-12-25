"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Bricolage_Grotesque } from "next/font/google";
import { AlertCircle, Asterisk, Check, Eye, EyeOff, Gift, Loader2 } from "lucide-react";
import Image from "next/image";
import MobileOtpVerification from "@/component/MobileOtpVerification";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const FIELDS = [
  { name: "name", label: "Full name", type: "text", placeholder: "Enter your full name", autoComplete: "name" },
  { name: "mobile", label: "Mobile number", type: "tel", placeholder: "10 digit mobile number", autoComplete: "tel-national", inputMode: "numeric", maxLength: 10 },
  { name: "city", label: "City", type: "text", placeholder: "Enter your city", autoComplete: "address-level2" },
  { name: "password", label: "Password", type: "password", placeholder: "Minimum 8 characters", autoComplete: "new-password" },
  { name: "confirmPassword", label: "Confirm password", type: "password", placeholder: "Confirm your password", autoComplete: "new-password" },
];

const BUTTON = {
  idle: { text: "Create account", style: "bg-[#1b0b2e] text-[#d4ff3f] hover:bg-[#6b3fa0]" },
  checking: { text: "Checking number...", style: "bg-[#6b3fa0] text-white", Icon: Loader2, spin: true },
  processing: { text: "Creating account...", style: "bg-[#6b3fa0] text-white", Icon: Loader2, spin: true },
  signing: { text: "Signing you in...", style: "bg-[#6b3fa0] text-[#d4ff3f]", Icon: Loader2, spin: true },
  success: { text: "Success! Opening dashboard", style: "bg-[#d4ff3f] text-[#1b0b2e]", Icon: Check },
  error: { text: "Try again", style: "bg-red-600 text-white", Icon: AlertCircle },
};

const INPUT =
  "w-full rounded-lg border border-gray-200 px-4 py-3 outline-none placeholder:text-gray-400 focus:border-[#6b3fa0] focus:ring-2 focus:ring-[#6b3fa0]/20";
const YOUTUBE_ID = "V7EhNKvbjJo";

function CityInput({ value, onChange }) {
  const [cities, setCities] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [state, setState] = useState("idle"); // idle | searching | done | failed
  const query = value.trim();

  // Debounced search; older requests are aborted
  useEffect(() => {
    setCities([]);
    setActive(-1);
    if (!open || query.length < 2) {
      setState("idle");
      return;
    }

    setState("searching");
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/cities?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error();
        setCities(data.cities);
        setState("done");
      } catch (error) {
        if (error.name !== "AbortError") setState("failed");
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const select = (item) => {
    onChange(item.city);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") return setOpen(false);
    if (!open || !cities.length) return;

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (Math.max(i, step > 0 ? -1 : 0) + step + cities.length) % cities.length);
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      select(cities[active]);
    }
  };

  const showList = open && query.length >= 2;

  return (
    <div className="relative">
      <input
        id="city"
        name="city"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        placeholder="Search your city"
        required
        autoComplete="off"
        role="combobox"
        aria-expanded={showList}
        aria-controls="city-list"
        aria-activedescendant={active >= 0 ? `city-${active}` : undefined}
        className={INPUT}
      />

      {showList && (
        <ul
          id="city-list"
          role="listbox"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 text-sm shadow-xl"
        >
          {cities.map((item, i) => (
            <li
              key={item.id}
              id={`city-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(item)}
              className={`cursor-pointer px-4 py-2 hover:bg-[#d4ff3f] ${i === active ? "bg-[#d4ff3f]" : ""}`}
            >
              <span className="font-bold">{item.city}</span>
              {item.state && <span className="block text-xs text-gray-500">{item.state}</span>}
            </li>
          ))}
          {!cities.length && (
            <li className="px-4 py-2 text-gray-500">
              {state === "failed"
                ? "Couldn’t load cities. You can type yours."
                : state === "done"
                  ? "No city found"
                  : "Searching..."}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

export default function SignupPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const referralCode = searchParams.get("ref");

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    city: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [referralStatus, setReferralStatus] = useState("checking");
  const [otpOpen, setOtpOpen] = useState(false);
  const [otpPurpose, setOtpPurpose] = useState("registration");
  const [notice, setNotice] = useState("");

  // Capture referral cookie before signup
  useEffect(() => {
    let active = true;

    async function trackReferral() {
      if (!referralCode) {
        setReferralStatus("none");
        return;
      }

      try {
        const res = await fetch(
          `/api/referral/track?ref=${encodeURIComponent(referralCode)}`,
          { credentials: "same-origin" }
        );

        const data = await res.json();

        if (active) {
          setReferralStatus(data.success ? "valid" : "invalid");
        }
      } catch {
        if (active) setReferralStatus("failed");
      }
    }

    trackReferral();

    return () => {
      active = false;
    };
  }, [referralCode]);

  const busy = ["checking", "processing", "signing", "success"].includes(status);

  // Errors always bring the user back to the form
  const fail = (message) => {
    setOtpOpen(false);
    setError(message);
    setStatus("error");
  };

  const handleChange = (e) => {
    setStatus((prev) => (prev === "error" ? "idle" : prev));
    if (busy) return; // keep the number unchanged while it is being checked
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "mobile"
        ? value.replace(/\D/g, "").slice(0, 10)
        : value,
    }));
  };

  // Step 1: validate the form, check the number, then open OTP verification
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");

    if (form.mobile.length !== 10) {
      fail("Enter a valid 10 digit mobile number.");
      return;
    }

    if (form.password.length < 8) {
      fail("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      fail("Passwords do not match.");
      return;
    }

    if (referralStatus === "checking") {
      fail("Please wait while we verify your referral.");
      return;
    }

    setStatus("checking");

    try {
      const res = await fetch("/api/auth/user/check-mobile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: form.mobile }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Unable to check your number.");
      }

      if (data.registered) {
        fail("This number is already registered. Please log in instead.");
        return;
      }

      setStatus("idle");
      setOtpOpen(true);
    } catch (err) {
      fail(err.message || "Unable to check your number.");
    }
  };

  // Step 2: registration OTP is verified; create the member account.
  const createAccount = async ({ verificationToken }) => {
    setStatus("processing");
    setError("");
    setNotice("");

    try {
      // Ensure the referral cookie is set before signup.
      if (referralCode && referralStatus === "valid") {
        const trackingResponse = await fetch(
          `/api/referral/track?ref=${encodeURIComponent(referralCode)}`,
          { credentials: "same-origin" }
        );

        const trackingData = await trackingResponse.json();

        if (!trackingResponse.ok || !trackingData.success) {
          throw new Error("Unable to verify referral. Please try again.");
        }
      }

      const response = await fetch("/api/auth/user/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          name: form.name.trim(),
          mobile: form.mobile,
          city: form.city.trim(),
          password: form.password,
          verificationToken,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Signup failed.");
      }

      // Registration proof is purpose=registration. It cannot be used to log in.
      // Request a separate purpose=login OTP for the newly created member.
      setOtpPurpose("login");
      setStatus("idle");
      setNotice("Account created successfully. Verify your mobile once more to sign in.");
      setOtpOpen(true);
    } catch (err) {
      setError(err.message || "Something went wrong while creating your account.");
      setStatus("error");
    }
  };

  // Step 3: consume the one-time login proof through the Auth.js user-otp provider.
  const completeAutoLogin = async ({ verificationToken }) => {
    setStatus("signing");
    setError("");
    setNotice("");

    try {
      const loginResult = await signIn("user-otp", {
        mobile: form.mobile,
        verificationToken,
        redirect: false,
        callbackUrl: "/dashboard",
      });

      if (loginResult?.error || !loginResult?.ok) {
        throw new Error(
          "Your account was created, but automatic login failed. Please log in from the login page."
        );
      }

      setStatus("success");
      await new Promise((resolve) => setTimeout(resolve, 600));
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      // Keep the account. Do not send the user back through registration.
      setOtpOpen(false);
      setOtpPurpose("registration");
      setStatus("error");
      setError(err.message || "Automatic login failed. Please log in.");
    }
  };

  const { text, style, Icon, spin } = BUTTON[status];

  return (
    <main className={`${display.className} grid min-h-screen bg-white text-[#1b0b2e] lg:grid-cols-2`}>
      {/* Left: video, gradient overlay, content */}
      <section className="relative isolate m-3 flex min-h-[260px] flex-col justify-between overflow-hidden rounded-3xl bg-[#1b0b2e] p-6 lg:sticky lg:top-3 lg:h-[calc(100vh-1.5rem)] lg:p-10">
        {/* Video background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [container-type:size] motion-reduce:hidden">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_ID}&controls=0&disablekb=1&playsinline=1&rel=0`}
            title="Background video"
            allow="autoplay; encrypted-media"
            tabIndex={-1}
            className="absolute left-1/2 top-1/2 h-[max(100cqh,56.25cqw)] w-[max(100cqw,177.78cqh)] -translate-x-1/2 -translate-y-1/2 scale-125 border-0"
          />
        </div>

        {/* Gradient overlay */}
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,#6b3fa0_0%,transparent_55%),radial-gradient(circle_at_20%_25%,#d4ff3f_0%,transparent_60%),radial-gradient(circle_at_20%_95%,#a98bd0_0%,transparent_50%)] opacity-70" />

        {/* Content */}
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
          <Image src='/logod.png' alt="purple club logo" height={120} width={120} />
          <h1 className="mt-4 text-3xl font-bold tracking-tight">
            {otpOpen ? "Check WhatsApp for OTP" : "Create an account"}
          </h1>
          <p className="mb-6 mt-2 text-sm text-gray-500">
            {otpOpen
              ? "Enter the 6-digit code to finish creating your account."
              : "Your community. Your journey. Your transformation."}
          </p>

          {referralCode && (
            <div className="mb-5 flex gap-3 rounded-xl bg-[#d4ff3f] p-3">
              <Gift size={20} className="shrink-0" />
              <div className="min-w-0 text-xs" aria-live="polite">
                <p className="text-sm font-bold">You are joining through a referral.</p>
                <p className="mt-1 break-all">Referral: {referralCode}</p>
                {referralStatus === "valid" && (
                  <p className="mt-1 font-bold">Referral successfully verified.</p>
                )}
                {referralStatus === "invalid" && (
                  <p className="mt-1 font-bold text-red-700">
                    This referral link is invalid or expired. You can still register
                    without referral attribution.
                  </p>
                )}
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {notice && (
            <div role="status" className="mb-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">
              {notice}
            </div>
          )}

          {otpOpen ? (
            <>
              <MobileOtpVerification
                key={`${otpPurpose}-${form.mobile}`}
                embedded
                purpose={otpPurpose}
                mobile={form.mobile}
                lockMobile
                onVerified={otpPurpose === "registration" ? createAccount : completeAutoLogin}
                onCancel={() => {
                  setOtpOpen(false);
                  setOtpPurpose("registration");
                  setStatus("idle");
                  setNotice("");
                }}
              />

              {busy && (
                <p role="status" className={`mt-4 flex items-center justify-center gap-2 rounded-lg py-3.5 font-bold ${style}`}>
                  {Icon && <Icon size={18} className={spin ? "animate-spin" : ""} />}
                  {text}
                </p>
              )}
            </>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map(({ label, type, ...field }) => (
                <div
                  key={field.name}
                  className={["mobile", "city"].includes(field.name) ? "" : "sm:col-span-2"}
                >
                  <label htmlFor={field.name} className="mb-1.5 block text-sm font-medium">
                    {label}
                  </label>
                  {field.name === "city" ? (
                    <CityInput
                      value={form.city}
                      onChange={(city) => {
                        setForm((prev) => ({ ...prev, city }));
                        setStatus((prev) => (prev === "error" ? "idle" : prev));
                      }}
                    />
                  ) : (
                    <div className="relative">
                      <input
                        {...field}
                        id={field.name}
                        type={type === "password" && showPassword ? "text" : type}
                        value={form[field.name]}
                        onChange={handleChange}
                        required
                        className={`${INPUT} ${type === "password" ? "pr-11" : ""}`}
                      />
                      {type === "password" && (
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}

              <button
                type="submit"
                disabled={busy || referralStatus === "checking"}
                aria-live="polite"
                className={`flex w-full items-center justify-center gap-2 rounded-lg py-3.5 font-bold shadow-xl shadow-[#6b3fa0]/30 transition disabled:cursor-not-allowed sm:col-span-2 ${style}`}
              >
                {Icon && <Icon size={18} className={spin ? "animate-spin" : ""} />}
                {text}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/auth" className="font-bold text-[#6b3fa0]">
              Login
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}