"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  MapPin,
  CheckCircle2,
  LoaderCircle,
  Mail,
  Phone,
  User,
  ArrowRight,
  PartyPopper,
  Send,
} from "lucide-react";

const initialForm = { name: "", email: "", mobile: "", cityId: "", city: "", state: "" };

const inputClass =
  "h-12 w-full rounded-xl border-2 border-[#24152e] bg-white pl-11 pr-11 text-base font-medium text-[#24152e] outline-none transition placeholder:font-normal placeholder:text-[#24152e]/35 focus:-translate-y-0.5 focus:shadow-[3px_3px_0_#6b3fa0] sm:text-sm";

// Label + icon wrapper (module level so inputs never remount)
function Field({ id, label, icon: Icon, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold">
        {label}
      </label>
      <div className="relative">
        <Icon size={18} className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-[#6b3fa0]" />
        {children}
      </div>
    </div>
  );
}

export default function NotifyCityModal({ isOpen, onClose }) {
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [cityQuery, setCityQuery] = useState("");
  const [cities, setCities] = useState([]);
  const [cityLoading, setCityLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const cityWrapperRef = useRef(null);
  const nameInputRef = useRef(null);
  const closeTimer = useRef(null);

  useEffect(() => {
    setMounted(true);
    return () => clearTimeout(closeTimer.current);
  }, []);

  // Reset form whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    clearTimeout(closeTimer.current);
    setForm(initialForm);
    setCityQuery("");
    setCities([]);
    setError("");
    setSuccess(false);
    setDropdownOpen(false);
  }, [isOpen]);

  // City autocomplete API
  useEffect(() => {
    if (!isOpen || form.cityId || cityQuery.trim().length < 2) {
      setCities([]);
      setCityLoading(false);
      setDropdownOpen(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setCityLoading(true);
        const response = await fetch(`/api/cities?q=${encodeURIComponent(cityQuery.trim())}`);
        const data = await response.json();

        if (!response.ok || !data.success) throw new Error("Could not load cities.");

        if (!cancelled) {
          setCities(data.cities || []);
          setDropdownOpen(true);
        }
      } catch {
        if (!cancelled) {
          setCities([]);
          setDropdownOpen(false);
        }
      } finally {
        if (!cancelled) setCityLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [cityQuery, isOpen, form.cityId]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleOutsideClick(event) {
      if (cityWrapperRef.current && !cityWrapperRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = setTimeout(() => nameInputRef.current?.focus(), 150);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Escape key
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !submitting) onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, submitting, onClose]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  }

  function handleCityInput(event) {
    setCityQuery(event.target.value);
    setForm((previous) => ({ ...previous, cityId: "", city: "", state: "" }));
    setDropdownOpen(true);
    setError("");
  }

  function selectCity(city) {
    setForm((previous) => ({
      ...previous,
      cityId: city.id,
      city: city.city,
      state: city.state || "",
    }));
    setCityQuery(city.state ? `${city.city}, ${city.state}` : city.city);
    setDropdownOpen(false);
    setCities([]);
    setCityLoading(false);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.cityId || !form.city) {
      setError("Please select a city from the suggestions.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    const digits = form.mobile.replace(/\D/g, "");

    if (digits.length < 10 || digits.length > 15) {
      setError("Please enter a valid mobile number.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch("/api/city-notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          cityId: form.cityId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong. Please try again.");
      }

      setSuccess(true);
      closeTimer.current = setTimeout(onClose, 1800);
    } catch (err) {
      setError(err.message || "Unable to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex justify-center overflow-y-auto bg-[#180e20]/75 p-3 backdrop-blur-md sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notify-title"
        className="relative my-auto h-fit w-full max-w-md rounded-3xl border-[3px] border-[#24152e] bg-[#fffaf0] text-[#24152e] shadow-[8px_8px_0_#d4ff3f]"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#24152e] bg-white shadow-[2px_2px_0_#24152e] transition hover:rotate-90 hover:bg-[#f6a8d9] disabled:opacity-50"
        >
          <X size={18} />
        </button>

        {success ? (
          <div role="status" className="flex min-h-[380px] flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-20 w-20 -rotate-6 items-center justify-center rounded-3xl border-2 border-[#24152e] bg-[#d4ff3f] shadow-[4px_4px_0_#24152e]">
              <PartyPopper size={39} strokeWidth={1.7} />
            </div>
            <h3 id="notify-title" className="mt-7 text-3xl font-extrabold tracking-tight">
              You&apos;re on the list!
            </h3>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#24152e]/65">
              We can&apos;t wait to bring Purple Club to <strong>{form.city}</strong>. Keep an eye on your inbox!
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="relative overflow-hidden rounded-t-[21px] border-b-[3px] border-[#24152e] bg-[#6b3fa0] px-6 pb-6 pt-7 text-white">
              <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#9a6bd6]" />
              <div className="pointer-events-none absolute bottom-4 right-10 h-4 w-4 rotate-12 rounded-sm bg-[#d4ff3f]" />
              <div className="pointer-events-none absolute right-24 top-5 h-3 w-3 rounded-full bg-[#f6a8d9]" />

              <span className="relative inline-flex -rotate-3 items-center gap-1 rounded-full border-2 border-[#24152e] bg-[#f6a8d9] px-3 py-1 text-xs font-extrabold text-[#24152e] shadow-[2px_2px_0_#24152e]">
                <MapPin size={13} strokeWidth={2.5} />
                Your city next?
              </span>
              <h2 id="notify-title" className="relative mt-3 max-w-[85%] text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                Bring Purple Club to your city
              </h2>
              <p className="relative mt-2 text-sm text-white/85">
                Tell us where you are. We&apos;ll let you know when we arrive.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-5 pb-6 pt-5 sm:px-6">
              <Field id="notify-name" label="Your name" icon={User}>
                <input
                  id="notify-name"
                  ref={nameInputRef}
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder="Full name"
                  maxLength={100}
                  required
                  className={inputClass}
                />
              </Field>

              <div ref={cityWrapperRef} className="relative">
                <Field id="notify-city" label="Your city" icon={MapPin}>
                  <input
                    id="notify-city"
                    autoComplete="off"
                    value={cityQuery}
                    onChange={handleCityInput}
                    onFocus={() => {
                      if (!form.cityId && cityQuery.trim().length >= 2) setDropdownOpen(true);
                    }}
                    placeholder="Search your city"
                    required
                    className={`${inputClass} ${form.cityId ? "!bg-[#e6f4a6]" : ""}`}
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2">
                    {cityLoading ? (
                      <LoaderCircle size={17} className="animate-spin text-[#6b3fa0]" />
                    ) : form.cityId ? (
                      <CheckCircle2 size={18} className="text-[#2f5a18]" />
                    ) : null}
                  </span>
                </Field>

                {dropdownOpen && cityQuery.trim().length >= 2 && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-52 overflow-y-auto rounded-xl border-2 border-[#24152e] bg-white p-1.5 shadow-[4px_4px_0_#24152e]">
                    {cityLoading ? (
                      <p className="px-3 py-3 text-sm text-[#24152e]/60">Finding your city...</p>
                    ) : cities.length > 0 ? (
                      cities.map((city) => (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => selectCity(city)}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-[#d4ff3f] focus-visible:bg-[#d4ff3f] focus-visible:outline-none"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold">{city.city}</span>
                            {city.state && <span className="block text-xs text-[#24152e]/55">{city.state}</span>}
                          </span>
                          <ArrowRight size={15} />
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-3 text-sm text-[#24152e]/60">No cities found. Try another spelling.</p>
                    )}
                  </div>
                )}
              </div>

              <Field id="notify-mobile" label="Mobile number" icon={Phone}>
                <input
                  id="notify-mobile"
                  name="mobile"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={form.mobile}
                  onChange={updateField}
                  placeholder="10 digit mobile number"
                  maxLength={20}
                  required
                  className={inputClass}
                />
              </Field>

              <Field id="notify-email" label="Email address" icon={Mail}>
                <input
                  id="notify-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="you@example.com"
                  maxLength={254}
                  required
                  className={inputClass}
                />
              </Field>

              {error && (
                <p role="alert" className="rounded-xl border-2 border-[#24152e] bg-[#ffd6d6] px-3 py-2 text-xs font-semibold text-[#7a1020]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-[#24152e] bg-[#d4ff3f] px-5 py-3 text-sm font-extrabold shadow-[4px_4px_0_#24152e] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#24152e] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Notify me
                    <Send size={17} className="transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-[#24152e]/55">
                No spam. Just a heads-up when Purple Club gets closer to you.
              </p>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}