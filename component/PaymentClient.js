"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toPng } from "html-to-image";
import {
  ArrowDownToLine,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  ExternalLink,
  FilterX,
  Loader2,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";

const CARD =
  "rounded-3xl border border-[#ECE6F3] bg-white shadow-[0_1px_2px_rgba(36,17,47,0.04),0_8px_24px_-12px_rgba(106,63,158,0.12)]";
const SOFT_BOX = "rounded-2xl border border-[#ECE6F3] bg-[#FAF8FD]";
const ICON_TILE =
  "flex shrink-0 items-center justify-center rounded-xl bg-[#F1EAF8] text-[#6a3f9e]";
const LIME_TILE =
  "flex shrink-0 items-center justify-center rounded-xl bg-[#B9D63B] text-[#1E2A00]";
const LIME_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#B9D63B] px-5 py-2.5 text-sm font-semibold text-[#1E2A00] shadow-[0_1px_2px_rgba(88,112,0,0.25)] transition hover:bg-[#c6e04a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#B9D63B]/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";
const OUTLINE_BTN =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E3DAEE] bg-white px-4 py-2 text-xs font-semibold text-[#4B176B] transition hover:bg-[#F7F3FB] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#6a3f9e]/15 disabled:cursor-not-allowed disabled:opacity-40";

// Business details printed on every invoice. Edit here.
const BUSINESS = {
  brand: "PURPLE CLUB",
  website: "www.purpleclub.in",
  legalName: "Inshape Runners club",
  pan: "AGAPN6104E",
  bank: {
    holder: "Inshape Runners club",
    name: "ICICI BANK LIMITED",
    branch: "KOTA",
    ifsc: "ICIC0000184",
    accountNumber: "018405501062",
  },
};

const STATUS_CONFIG = {
  success: { label: "Successful", className: "bg-[#EDF5C8] text-[#44590d]", dot: "bg-[#769000]", Icon: CheckCircle2 },
  successful: { label: "Successful", className: "bg-[#EDF5C8] text-[#44590d]", dot: "bg-[#769000]", Icon: CheckCircle2 },
  completed: { label: "Successful", className: "bg-[#EDF5C8] text-[#44590d]", dot: "bg-[#769000]", Icon: CheckCircle2 },
  paid: { label: "Paid", className: "bg-[#EDF5C8] text-[#44590d]", dot: "bg-[#769000]", Icon: CheckCircle2 },
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700", dot: "bg-amber-400", Icon: Clock3 },
  initiated: { label: "Initiated", className: "bg-amber-50 text-amber-700", dot: "bg-amber-400", Icon: Clock3 },
  processing: { label: "Processing", className: "bg-amber-50 text-amber-700", dot: "bg-amber-400", Icon: Clock3 },
  failed: { label: "Failed", className: "bg-red-50 text-red-600", dot: "bg-red-400", Icon: XCircle },
  failure: { label: "Failed", className: "bg-red-50 text-red-600", dot: "bg-red-400", Icon: XCircle },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-600", dot: "bg-red-400", Icon: XCircle },
  canceled: { label: "Cancelled", className: "bg-red-50 text-red-600", dot: "bg-red-400", Icon: XCircle },
};

function formatDate(value, withTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", withTime
    ? { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }
    : { day: "numeric", month: "short", year: "numeric" });
}

function formatMoney(amount, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

function StatusTag({ status }) {
  const config = STATUS_CONFIG[String(status || "").toLowerCase()] || {
    label: status || "Unknown",
    className: "bg-[#F1EAF8] text-[#5a3a80]",
    dot: "bg-[#9a86ab]",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${config.className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function SummaryCard({ label, value, hint, icon: Icon, highlight = false }) {
  return (
    <div className={`${CARD} p-4 sm:p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#82768b]">{label}</p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-[#24112f]">{value}</p>
          {hint && <p className="mt-1 text-[11px] text-[#9a929d]">{hint}</p>}
        </div>
        <div className={`h-10 w-10 ${highlight ? LIME_TILE : ICON_TILE}`}>
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onChange, children }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-[11px] font-semibold text-[#786b82]">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-xl border border-[#E3DAEE] bg-white px-3 py-2.5 text-xs text-[#24112f] outline-none transition focus:border-[#6a3f9e]/50 focus:ring-4 focus:ring-[#6a3f9e]/10">
        {children}
      </select>
    </label>
  );
}

export default function PaymentsClient() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [productId, setProductId] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState("10");

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!selectedPayment) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event) {
      if (event.key === "Escape") setSelectedPayment(null);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedPayment]);

  const loadPayments = useCallback(async ({ quiet = false } = {}) => {
    try {
      if (quiet) setRefreshing(true);
      else setLoading(true);
      setError("");
      const params = new URLSearchParams({
        page: String(page),
        limit,
        status,
        productId,
      });
      if (query.trim()) params.set("q", query.trim());
      if (from) params.set("from", from);
      if (to) params.set("to", to);

      const response = await fetch(`/api/payments?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message || "Unable to load payments.");
      setData(result);
    } catch (err) {
      console.error("LOAD PAYMENTS ERROR:", err);
      setError(err?.message || "Unable to load your payments.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, limit, status, productId, query, from, to]);

  useEffect(() => {
    const timer = setTimeout(() => loadPayments(), 250);
    return () => clearTimeout(timer);
  }, [loadPayments]);

  const payments = data?.payments || [];
  const summary = data?.summary || { total: 0, successful: 0, pending: 0, failed: 0, successfulAmount: 0 };
  const pagination = data?.pagination || { page: 1, limit: Number(limit), total: 0, totalPages: 1 };
  const products = data?.filters?.products || [];
  const hasFilters = Boolean(query || status !== "all" || productId !== "all" || from || to);

  const pageNumbers = useMemo(() => {
    const total = pagination.totalPages || 1;
    const current = pagination.page || 1;
    const start = Math.max(1, Math.min(current - 2, total - 4));
    return Array.from({ length: Math.max(0, Math.min(5, total - start + 1)) }, (_, index) => start + index);
  }, [pagination.page, pagination.totalPages]);

  function clearFilters() {
    setQuery("");
    setStatus("all");
    setProductId("all");
    setFrom("");
    setTo("");
    setPage(1);
  }

  if (loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-[#6a3f9e]" />
          <p className="text-sm text-[#6f6577]">Loading your payment history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans text-[#24112f]">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6a3f9e]">Your account</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#1a0f24] sm:text-4xl">Payment history</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#6f6577] sm:text-base">View your membership payments, track transaction status, and find payment details whenever you need them.</p>
        </div>
        <button type="button" onClick={() => loadPayments({ quiet: true })} disabled={refreshing} className={LIME_BTN}>
          <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
          Refresh payments
        </button>
      </header>

      {error && (
        <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => loadPayments()} className="font-semibold underline">Try again</button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total transactions" value={summary.total} hint="All payment attempts" icon={ReceiptText} />
        <SummaryCard label="Successful payments" value={summary.successful} hint="Completed transactions" icon={CheckCircle2} highlight />
        <SummaryCard label="Pending payments" value={summary.pending} hint="Awaiting confirmation" icon={Clock3} />
        <SummaryCard label="Successful amount" value={formatMoney(summary.successfulAmount)} hint="Total successfully paid" icon={CreditCard} />
      </section>

      <section className={`${CARD} overflow-hidden`}>
        <div className="border-b border-[#ECE6F3] px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-[#24112f]">All transactions</h2>
              <p className="mt-1 text-xs text-[#8a8190]">Search and filter your membership payment records.</p>
            </div>
            <span className="mt-2 w-fit rounded-full bg-[#F1EAF8] px-3 py-1 text-[11px] font-semibold text-[#6a3f9e] sm:mt-0">{pagination.total} records</span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-6">
            <label className="relative block sm:col-span-2 xl:col-span-2">
              <span className="mb-1.5 block text-[11px] font-semibold text-[#786b82]">Search payments</span>
              <Search size={14} className="pointer-events-none absolute left-3.5 top-[37px] -translate-y-1/2 text-[#8b7898]" />
              <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Transaction ID, request ID, plan..." className="w-full rounded-xl border border-[#E3DAEE] bg-white py-2.5 pl-9 pr-3 text-xs text-[#24112f] outline-none transition placeholder:text-[#aaa0b0] focus:border-[#6a3f9e]/50 focus:ring-4 focus:ring-[#6a3f9e]/10" />
            </label>
            <FilterSelect label="Payment status" value={status} onChange={(value) => { setStatus(value); setPage(1); }}>
              <option value="all">All statuses</option>
              <option value="success">Successful</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
            </FilterSelect>
            <FilterSelect label="Membership plan" value={productId} onChange={(value) => { setProductId(value); setPage(1); }}>
              <option value="all">All plans</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
            </FilterSelect>
            <label className="block min-w-0">
              <span className="mb-1.5 block text-[11px] font-semibold text-[#786b82]">From date</span>
              <input type="date" value={from} max={to || undefined} onChange={(event) => { setFrom(event.target.value); setPage(1); }} className="w-full min-w-0 rounded-xl border border-[#E3DAEE] bg-white px-3 py-2.5 text-xs text-[#24112f] outline-none focus:border-[#6a3f9e]/50 focus:ring-4 focus:ring-[#6a3f9e]/10" />
            </label>
            <label className="block min-w-0">
              <span className="mb-1.5 block text-[11px] font-semibold text-[#786b82]">To date</span>
              <input type="date" value={to} min={from || undefined} onChange={(event) => { setTo(event.target.value); setPage(1); }} className="w-full min-w-0 rounded-xl border border-[#E3DAEE] bg-white px-3 py-2.5 text-xs text-[#24112f] outline-none focus:border-[#6a3f9e]/50 focus:ring-4 focus:ring-[#6a3f9e]/10" />
            </label>
          </div>
          {hasFilters && (
            <div className="mt-3 flex justify-end">
              <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6a3f9e] hover:underline"><FilterX size={13} /> Clear filters</button>
            </div>
          )}
        </div>

        {payments.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className={`mx-auto h-16 w-16 rounded-2xl ${ICON_TILE}`}><ReceiptText size={26} /></div>
            <h3 className="mt-5 text-xl font-bold text-[#24112f]">No payments found</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[#6f6577]">{hasFilters ? "Try changing your filters or search terms." : "Your membership payment transactions will appear here."}</p>
            {hasFilters && <button type="button" onClick={clearFilters} className={`${OUTLINE_BTN} mt-5`}><FilterX size={14} /> Clear filters</button>}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead><tr className="border-b border-[#ECE6F3] bg-[#FAF8FD] text-[11px] font-medium text-[#8a8190]">
                  <th className="px-5 py-3 font-medium sm:px-6">Transaction</th>
                  <th className="px-4 py-3 font-medium">Membership</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium sm:px-6">Details</th>
                </tr></thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} onClick={() => setSelectedPayment(payment)} className="group cursor-pointer border-b border-[#F1ECF6] text-xs transition last:border-b-0 hover:bg-[#FAF8FD]">
                      <td className="px-5 py-4 sm:px-6">
                        <p className="font-semibold text-[#24112f]">{payment.txnId || "Transaction"}</p>
                        <p className="mt-1 text-[10px] text-[#9a929d]">{(payment.gateway || "Payment gateway").toUpperCase()}</p>
                      </td>
                      <td className="px-4 py-4"><p className="font-semibold text-[#4a4150]">{payment.productName}</p><p className="mt-1 text-[10px] text-[#9a929d]">{payment.productId}</p></td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#6f6577]">{formatDate(payment.createdAt, true)}</td>
                      <td className="whitespace-nowrap px-4 py-4 font-bold tabular-nums text-[#24112f]">{formatMoney(payment.amount, payment.currency)}</td>
                      <td className="px-4 py-4"><StatusTag status={payment.status} /></td>
                      <td className="px-5 py-4 text-right sm:px-6"><button type="button" onClick={(event) => { event.stopPropagation(); setSelectedPayment(payment); }} className={`${OUTLINE_BTN} px-3 py-1.5`}>View <ChevronRight size={13} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 p-4 md:hidden">
              {payments.map((payment) => (
                <button type="button" key={payment.id} onClick={() => setSelectedPayment(payment)} className="w-full rounded-2xl border border-[#ECE6F3] bg-white p-4 text-left transition active:scale-[0.99] hover:bg-[#FAF8FD]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className={`h-10 w-10 ${ICON_TILE}`}><CreditCard size={17} /></div>
                      <div className="min-w-0"><p className="truncate text-sm font-bold text-[#24112f]">{payment.productName}</p><p className="mt-1 truncate text-[10px] text-[#8a8190]">{payment.txnId || "Transaction"}</p></div>
                    </div>
                    <StatusTag status={payment.status} />
                  </div>
                  <div className="mt-4 flex items-end justify-between gap-3 border-t border-[#F1ECF6] pt-3">
                    <div><p className="text-[10px] text-[#9a929d]">Amount</p><p className="mt-0.5 text-base font-bold text-[#24112f]">{formatMoney(payment.amount, payment.currency)}</p></div>
                    <div className="text-right"><p className="text-[10px] text-[#9a929d]">Payment date</p><p className="mt-0.5 text-xs font-medium text-[#6f6577]">{formatDate(payment.createdAt)}</p></div>
                  </div>
                  <div className="mt-3 flex items-center justify-end gap-1 text-[11px] font-semibold text-[#6a3f9e]">View details <ChevronRight size={13} /></div>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="flex flex-col gap-3 border-t border-[#ECE6F3] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#8a8190]">
            <span>{pagination.total === 0 ? "0 records" : `${(pagination.page - 1) * pagination.limit + 1}–${Math.min(pagination.page * pagination.limit, pagination.total)} of ${pagination.total}`}</span>
            <label className="flex items-center gap-2">Rows
              <select value={limit} onChange={(event) => { setLimit(event.target.value); setPage(1); }} className="rounded-lg border border-[#E3DAEE] bg-white px-2 py-1.5 text-[11px] text-[#4a4150] outline-none"><option value="10">10</option><option value="20">20</option><option value="50">50</option></select>
            </label>
          </div>
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <button type="button" disabled={pagination.page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className={`${OUTLINE_BTN} px-3 py-2`}><ChevronLeft size={14} /> Previous</button>
            <div className="flex items-center gap-1">
              {pageNumbers.map((number) => <button type="button" key={number} onClick={() => setPage(number)} className={`h-8 min-w-8 rounded-full px-2 text-xs font-semibold transition ${number === pagination.page ? "bg-[#6a3f9e] text-white" : "text-[#6f6577] hover:bg-[#F1EAF8]"}`}>{number}</button>)}
            </div>
            <button type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))} className={`${OUTLINE_BTN} px-3 py-2`}>Next <ChevronRight size={14} /></button>
          </div>
        </div>
      </section>

      <div className="flex items-start gap-2 rounded-2xl border border-[#ECE6F3] bg-[#FAF8FD] px-4 py-3 text-[11px] leading-5 text-[#82768b]">
        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#6a3f9e]" />
        Payment status is shown as recorded by the payment system. If a payment remains pending, its final status may update after gateway confirmation.
      </div>

      {mounted && selectedPayment && createPortal(
        <InvoiceModal payment={selectedPayment} onClose={() => setSelectedPayment(null)} />,
        document.body
      )}
    </div>
  );
}

/* =====================================================================
   INVOICE (printer-style receipt, animated, downloads as PNG)
===================================================================== */

const PRINT_DURATION_MS = 3200;

function InvoiceLine({ label, value, bold = false, delay = 0 }) {
  return (
    <div
      className="invoice-line flex items-start justify-between gap-3 text-[11px] leading-relaxed"
      style={{ animationDelay: `${delay}s` }}
    >
      <span className="shrink-0 text-[#555]">{label}</span>
      <span className={`min-w-0 break-all text-right ${bold ? "font-bold text-[#111]" : "text-[#222]"}`}>
        {value || "—"}
      </span>
    </div>
  );
}

function Dashed({ delay = 0 }) {
  return (
    <div
      className="invoice-line my-3 border-t border-dashed border-[#9a9a9a]"
      style={{ animationDelay: `${delay}s` }}
    />
  );
}

// Deterministic barcode from the transaction id
function Barcode({ seed = "PURPLE" }) {
  const bars = useMemo(() => {
    const text = `${seed}`.padEnd(14, "0");
    const out = [];
    for (let i = 0; i < 46; i += 1) {
      const code = text.charCodeAt(i % text.length) + i * 7;
      out.push({ w: (code % 3) + 1, gap: ((code >> 2) % 2) + 1 });
    }
    return out;
  }, [seed]);

  return (
    <div className="flex h-12 items-stretch justify-center overflow-hidden" aria-hidden="true">
      {bars.map((bar, index) => (
        <span
          key={index}
          style={{ width: bar.w, marginRight: bar.gap, backgroundColor: "#111" }}
        />
      ))}
    </div>
  );
}

function stampFor(status) {
  const value = String(status || "").toLowerCase();
  if (["success", "successful", "completed", "paid"].includes(value)) {
    return { text: "PAID", color: "#2f7a1f" };
  }
  if (["pending", "initiated", "processing"].includes(value)) {
    return { text: "PENDING", color: "#b7791f" };
  }
  return { text: "FAILED", color: "#c0392b" };
}

function InvoiceModal({ payment, onClose }) {
  const paperRef = useRef(null);
  const [printed, setPrinted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  const customerName = [payment.customer?.firstName, payment.customer?.lastName]
    .filter(Boolean)
    .join(" ");
  const stamp = stampFor(payment.status);
  const isOpenPayment =
    payment.checkoutUrl &&
    ["pending", "initiated", "processing"].includes(String(payment.status).toLowerCase());
  const maskedAccount = `XXXXXXXX${BUSINESS.bank.accountNumber.slice(-4)}`;
  const invoiceNo = payment.txnId || payment.requestId || payment.id;

  useEffect(() => {
    const timer = setTimeout(() => setPrinted(true), PRINT_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  async function handleDownload() {
    if (!paperRef.current || saving) return;

    setSaving(true);
    setSaveError("");
    setSaved(false);

    try {
      if (document.fonts?.ready) await document.fonts.ready;

      const dataUrl = await toPng(paperRef.current, {
        pixelRatio: 3,
        cacheBust: true,
      });

      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `purple-invoice-${invoiceNo || "receipt"}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error("INVOICE IMAGE ERROR:", err);
      setSaveError("Could not create the image. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Payment invoice"
      onClick={onClose}
      className="fixed inset-0 z-[1000] overflow-y-auto bg-[#24112f]/75 font-sans backdrop-blur-sm"
    >
      <style>{`
        @keyframes paper-feed {
          from { transform: translate3d(0, -100%, 0); }
          to   { transform: translate3d(0, 0, 0); }
        }
        @keyframes stamp-in {
          0%   { opacity: 0; transform: rotate(-14deg) scale(2.4); }
          60%  { opacity: 1; transform: rotate(-14deg) scale(0.92); }
          100% { opacity: 0.92; transform: rotate(-14deg) scale(1); }
        }
        @keyframes led-blink {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.25; }
        }
        .paper-feed { will-change: transform; animation: paper-feed ${PRINT_DURATION_MS}ms cubic-bezier(0.37, 0.1, 0.3, 1) both; }
                .invoice-stamp { opacity: 0; animation: stamp-in 0.45s ${PRINT_DURATION_MS / 1000 + 0.05}s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .printer-led-busy { animation: led-blink 0.5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .paper-feed { animation: none; }
          .invoice-stamp { opacity: 0.92; animation: none; transform: rotate(-14deg); }
          .printer-led-busy { animation: none; }
        }
      `}</style>

      <div className="flex min-h-full flex-col items-center px-4 pb-28 pt-6">
        <div onClick={(event) => event.stopPropagation()} className="w-full max-w-[360px]">
          {/* Top bar */}
          <div className="mb-4 flex items-center justify-between gap-3 text-white">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B9D63B]">
                {printed ? "Invoice ready" : "Generating invoice..."}
              </p>
              <h2 className="text-lg font-bold tracking-tight">Payment invoice</h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 text-white transition hover:bg-white/10"
            >
              <X size={17} />
            </button>
          </div>

          {/* Printer */}
          <div className="relative z-20 h-10 rounded-full border border-[#c9c9cf] bg-gradient-to-b from-[#f1f1f4] via-[#d8d8de] to-[#aeaeb6] shadow-[0_6px_14px_rgba(0,0,0,0.35)]">
            <div className="absolute inset-x-5 top-1/2 h-3 -translate-y-1/2 rounded-full bg-[#1f1f25] shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]" />
            <span
              className={`absolute right-2.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full ${
                printed ? "bg-[#4ade80]" : "printer-led-busy bg-[#facc15]"
              }`}
            />
          </div>

          {/* Paper clip area: paper slides out from the printer slot */}
          <div className="relative z-30 mx-5 -mt-5 overflow-hidden">
            <div className="paper-feed">
              {/* ======= CAPTURED NODE (downloaded as image) ======= */}
              <div
                ref={paperRef}
                className="relative bg-[#fdfdfb] px-5 pb-2 pt-7 font-mono text-[#111]"
                style={{ fontFamily: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, 'Courier New', monospace" }}
              >
                {/* Status stamp */}
                <div
                  className="invoice-stamp pointer-events-none absolute left-3 top-9 rounded-md border-[3px] px-2 py-0.5 text-base font-black tracking-widest"
                  style={{ color: stamp.color, borderColor: stamp.color }}
                >
                  {stamp.text}
                </div>

                {/* Header */}
                <div className="invoice-line text-center" style={{ animationDelay: "0.3s" }}>
                  <p className="text-[11px] font-bold tracking-[0.3em] text-[#444]">{BUSINESS.brand}</p>
                  <h3 className="mt-1 text-2xl font-black tracking-wide">INVOICE</h3>
                  <p className="mt-1 text-[10px] text-[#666]">{BUSINESS.website}</p>
                </div>

                <Dashed delay={0.45} />

                {/* Billed by */}
                <p className="invoice-line text-[10px] font-bold uppercase tracking-widest text-[#666]" style={{ animationDelay: "0.55s" }}>
                  Billed by
                </p>
                <div className="mt-1 space-y-0.5">
                  <InvoiceLine label="Name" value={BUSINESS.legalName} bold delay={0.65} />
                  <InvoiceLine label="PAN" value={BUSINESS.pan} delay={0.75} />
                  <InvoiceLine label="Branch" value={BUSINESS.bank.branch} delay={0.85} />
                </div>

                <Dashed delay={0.95} />

                {/* Invoice meta */}
                <div className="space-y-0.5">
                  <InvoiceLine label="Invoice no." value={invoiceNo} bold delay={1.05} />
                  <InvoiceLine label="Date" value={formatDate(payment.createdAt, true)} delay={1.15} />
                  <InvoiceLine label="Gateway" value={(payment.gateway || "—").toUpperCase()} delay={1.25} />
                  <InvoiceLine label="Status" value={stamp.text} delay={1.35} />
                </div>

                <Dashed delay={1.45} />

                {/* Billed to */}
                <p className="invoice-line text-[10px] font-bold uppercase tracking-widest text-[#666]" style={{ animationDelay: "1.5s" }}>
                  Billed to
                </p>
                <div className="mt-1 space-y-0.5">
                  <InvoiceLine label="Name" value={customerName} bold delay={1.6} />
                  <InvoiceLine label="Phone" value={payment.customer?.phone} delay={1.7} />
                  <InvoiceLine label="Email" value={payment.customer?.email} delay={1.8} />
                </div>

                <Dashed delay={1.9} />

                {/* Items */}
                <div className="invoice-line flex items-start justify-between gap-3 text-[11px]" style={{ animationDelay: "2s" }}>
                  <span className="min-w-0 break-words">1x {payment.productName}</span>
                  <span className="shrink-0 font-semibold">{formatMoney(payment.amount, payment.currency)}</span>
                </div>

                <Dashed delay={2.05} />

                <div className="invoice-line flex items-center justify-between" style={{ animationDelay: "2.1s" }}>
                  <span className="text-xs font-black tracking-wide">TOTAL AMOUNT</span>
                  <span className="text-lg font-black">{formatMoney(payment.amount, payment.currency)}</span>
                </div>

                <Dashed delay={2.15} />

                {/* Bank details */}
                <p className="invoice-line text-[10px] font-bold uppercase tracking-widest text-[#666]" style={{ animationDelay: "2.2s" }}>
                  Bank details
                </p>
                <div className="mt-1 space-y-0.5">
                  <InvoiceLine label="Holder" value={BUSINESS.bank.holder} delay={2.25} />
                  <InvoiceLine label="Bank" value={BUSINESS.bank.name} delay={2.3} />
                  <InvoiceLine label="A/C no." value={maskedAccount} delay={2.35} />
                  <InvoiceLine label="IFSC" value={BUSINESS.bank.ifsc} delay={2.4} />
                </div>

                <Dashed delay={2.45} />

                {/* Thank you + barcode */}
                <div className="invoice-line text-center" style={{ animationDelay: "2.5s" }}>
                  <p className="text-xl font-black tracking-wide">THANK YOU</p>
                  <p className="mt-0.5 text-[10px] text-[#666]">Make your Purple journey count.</p>
                </div>

                <div className="invoice-line mt-4" style={{ animationDelay: "2.6s" }}>
                  <Barcode seed={String(invoiceNo)} />
                  <p className="mt-1 break-all text-center text-[9px] tracking-widest text-[#555]">
                    {invoiceNo}
                  </p>
                  <p className="mt-2 text-center text-[9px] text-[#888]">
                    This is a computer generated invoice.
                  </p>
                </div>

                {/* Zig-zag torn edge */}
                <svg
                  aria-hidden="true"
                  width="100%"
                  height="10"
                  className="mt-3 block"
                  style={{ marginLeft: "-1.25rem", marginRight: "-1.25rem", width: "calc(100% + 2.5rem)" }}
                >
                  <defs>
                    <pattern id="invoice-zigzag" width="14" height="10" patternUnits="userSpaceOnUse">
                      <polygon points="0,0 14,0 7,10" fill="#fdfdfb" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="10" fill="url(#invoice-zigzag)" />
                </svg>
              </div>
              {/* ======= END CAPTURED NODE ======= */}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky actions */}
      <div
        onClick={(event) => event.stopPropagation()}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#24112f]/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md"
      >
        <div className="mx-auto w-full max-w-[360px]">
          {saveError && (
            <p role="alert" className="mb-2 text-center text-xs text-red-300">
              {saveError}
            </p>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!printed || saving}
              className={`${LIME_BTN} min-h-11 flex-1`}
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Creating image...
                </>
              ) : saved ? (
                <>
                  <CheckCircle2 size={16} /> Saved
                </>
              ) : (
                <>
                  <ArrowDownToLine size={16} />
                  {printed ? "Download invoice" : "Printing..."}
                </>
              )}
            </button>

            {isOpenPayment && (
              <a
                href={payment.checkoutUrl}
                target="_blank"
                rel="noreferrer"
                className={`${OUTLINE_BTN} min-h-11 flex-1`}
              >
                <ExternalLink size={14} /> Open payment page
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}