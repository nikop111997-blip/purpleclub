"use client";

import { useEffect, useState } from "react";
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
  Mail,
  User,
} from "lucide-react";

export default function MembershipButton({
  planId = "charter-membership",
  planName = "Charter Membership",
  price = 14999,
  priceLabel = "₹14,999",
  priceNote = "Charter membership",
  buttonText = "Get Membership",
  className = "",
  session = null,
}) {
  const [mounted, setMounted] = useState(false);

  const [activeModal, setActiveModal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [login, setLogin] = useState({
    mobile: "",
    password: "",
  });

  const [customer, setCustomer] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [error, setError] = useState("");

  // =========================================
  // PORTAL MOUNTING
  // =========================================

  useEffect(() => {
    setMounted(true);
  }, []);

  // =========================================
  // LOCK BACKGROUND SCROLL + ESCAPE
  // =========================================

  useEffect(() => {
    if (!activeModal) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleEscape(e) {
      if (e.key === "Escape" && !loading) {
        setActiveModal(null);
        setError("");
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [activeModal, loading]);

  // =========================================
  // PREFILL CUSTOMER FROM SESSION
  // =========================================

  function getCustomerFromSession(user) {
    const fullName = user?.name || "";

    const nameParts = fullName.trim().split(/\s+/).filter(Boolean);

    return {
      firstName: nameParts[0] || "",
      lastName: nameParts.slice(1).join(" ") || "",
      email: user?.email || "",
      phone: user?.mobile || "",
    };
  }

  // =========================================
  // OPEN MEMBERSHIP MODAL
  // =========================================

  function openMembershipModal() {
    setError("");

    if (session?.user) {
      setCustomer(getCustomerFromSession(session.user));
      setActiveModal("checkout");
    } else {
      setActiveModal("login");
    }
  }

  // =========================================
  // CLOSE MODAL
  // =========================================

  function closeModal() {
    if (loading) return;

    setActiveModal(null);
    setError("");
  }

  // =========================================
  // UPDATE LOGIN INPUTS
  // =========================================

  function updateLogin(e) {
    setLogin((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  }

  // =========================================
  // UPDATE CUSTOMER INPUTS
  // =========================================

  function updateCustomer(e) {
    setCustomer((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  }

  // =========================================
  // LOGIN
  // =========================================

  async function handleLogin(e) {
    e.preventDefault();

    setError("");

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

      // Login successful. Move directly to checkout.
      setCustomer((prev) => ({
        ...prev,
        phone: login.mobile,
      }));

      setError("");
      setActiveModal("checkout");
      setLoading(false);
    } catch (err) {
      console.error("Membership login error:", err);

      setError("Unable to login. Please try again.");
      setLoading(false);
    }
  }

  // =========================================
  // PAYMENT
  // =========================================

  async function handlePayment(e) {
    e.preventDefault();

    setError("");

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
        throw new Error(
          data.message || "Unable to initiate payment."
        );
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
  // STYLES
  // =========================================

  // text-base on mobile prevents iOS zoom on focus
  const inputClass =
    "h-11 w-full rounded-xl border border-[#E4DAEE] bg-[#FAF8FC] px-3.5 text-base text-[#24112f] outline-none transition placeholder:text-[#24112f]/35 focus:border-[#6b3fa0] focus:bg-white focus:ring-2 focus:ring-[#6b3fa0]/15 sm:text-sm";

  const labelClass =
    "mb-1.5 block text-xs font-semibold text-[#24112f]/70";

  const iconClass =
    "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6b3fa0]/60";

  const primaryBtnClass =
    "flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#6b3fa0] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#5a3488] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b3fa0] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

  // =========================================
  // UI
  // =========================================

  return (
    <>
      {/* =====================================
          MEMBERSHIP BUTTON
      ===================================== */}

      <button
        type="button"
        onClick={openMembershipModal}
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#6b3fa0] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#5a3488] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b3fa0] focus-visible:ring-offset-2 ${className}`}
      >
        {buttonText}
        <ArrowRight size={16} />
      </button>

      {/* =====================================
          PORTAL MODALS
      ===================================== */}

      {mounted &&
        activeModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[2147483647] flex items-end justify-center bg-[#24112f]/70 font-sans backdrop-blur-sm sm:items-center sm:p-5"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                closeModal();
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={
                activeModal === "login"
                  ? "Login to continue"
                  : "Complete your membership"
              }
              className="relative flex max-h-[100dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[24px] bg-white text-[#24112f] shadow-2xl sm:max-h-[92vh] sm:rounded-[28px]"
            >
              {/* CLOSE BUTTON */}

              <button
                type="button"
                onClick={closeModal}
                disabled={loading}
                className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#ECE6F3] bg-white text-[#6b3fa0] transition hover:bg-[#F7F3FB] disabled:opacity-40 sm:right-4 sm:top-4"
                aria-label="Close popup"
              >
                <X size={17} />
              </button>

              {/* =================================
                  LOGIN
              ================================= */}

              {activeModal === "login" && (
                <>
                  <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                    <div className="flex items-center gap-3 pr-10">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDE5F5] text-[#6b3fa0]">
                        <Crown size={22} />
                      </span>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6b3fa0]">
                          Purple Community
                        </p>
                        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                          Welcome back
                        </h2>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#756b7d]">
                      Login to continue with your {planName}.
                    </p>

                    <form
                      id="membership-login-form"
                      onSubmit={handleLogin}
                      className="mt-5 space-y-4"
                    >
                      {/* MOBILE */}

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
                            className={`${inputClass} pl-10`}
                            required
                          />
                        </div>
                      </div>

                      {/* PASSWORD */}

                      <div>
                        <label htmlFor="mb-password" className={labelClass}>
                          Password
                        </label>

                        <div className="relative">
                          <LockKeyhole size={17} className={iconClass} />

                          <input
                            id="mb-password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            value={login.password}
                            onChange={updateLogin}
                            placeholder="Enter your password"
                            className={`${inputClass} pl-10 pr-11`}
                            required
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowPassword((prev) => !prev)
                            }
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#24112f]/45 transition hover:text-[#6b3fa0]"
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? (
                              <EyeOff size={18} />
                            ) : (
                              <Eye size={18} />
                            )}
                          </button>
                        </div>
                      </div>
                    </form>

                    <p className="mt-5 text-xs leading-relaxed text-[#8b8192]">
                      Account creation is currently closed. Please contact a
                      Purple member or Ajay Sir for an invitation.
                    </p>
                  </div>

                  {/* STICKY ACTION */}

                  <div className="shrink-0 border-t border-[#ECE6F3] bg-white px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_20px_rgba(36,17,47,0.06)] sm:px-7 sm:py-5 sm:shadow-none">
                    {error && (
                      <div
                        role="alert"
                        className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600"
                      >
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      form="membership-login-form"
                      disabled={loading}
                      className={primaryBtnClass}
                    >
                      {loading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Logging in...
                        </>
                      ) : (
                        <>
                          Login &amp; Continue
                          <ArrowRight size={17} />
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}

              {/* =================================
                  CHECKOUT
              ================================= */}

              {activeModal === "checkout" && (
                <>
                  <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                    <div className="flex items-center gap-3 pr-10">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDE5F5] text-[#6b3fa0]">
                        <CheckCircle2 size={22} />
                      </span>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6b3fa0]">
                          Almost there
                        </p>
                        <h2 className="text-xl font-bold leading-tight tracking-tight sm:text-2xl">
                          Complete your membership
                        </h2>
                      </div>
                    </div>

                    {/* SELECTED PLAN */}

                    <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#E4DAEE] bg-[#F7F3FB] px-3.5 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">
                          {planName}
                        </p>
                        <p className="text-[11px] leading-tight text-[#756b7d]">
                          {priceNote}
                        </p>
                      </div>

                      <span className="shrink-0 text-lg font-extrabold text-[#6b3fa0]">
                        {priceLabel}
                      </span>
                    </div>

                    {/* CUSTOMER FORM */}

                    <form
                      id="membership-checkout-form"
                      onSubmit={handlePayment}
                      className="mt-4 space-y-3"
                    >
                      {/* NAME */}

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

                      {/* EMAIL */}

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

                      {/* PHONE */}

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

                  <div className="shrink-0 border-t border-[#ECE6F3] bg-white px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_20px_rgba(36,17,47,0.06)] sm:px-7 sm:py-5 sm:shadow-none">
                    {error && (
                      <div
                        role="alert"
                        className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600"
                      >
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      form="membership-checkout-form"
                      disabled={loading}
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
                          <LockKeyhole size={17} />
                        </>
                      )}
                    </button>

                    <p className="mt-2 text-center text-[11px] text-[#8b8192]">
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