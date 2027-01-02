
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  Package,
  Users,
  CheckCircle2,
  Clock3,
  Circle,
  ShieldAlert,
  LoaderCircle,
  UserRound,
  CalendarDays,
  MapPin,
  Check,
  AlertCircle,
  Gift,
} from "lucide-react";

const API = "/api/operations/events";

const BENEFITS = [
  {
    key: "tshirt",
    label: "T-Shirt",
    description: "Event / membership T-Shirt",
  },
  {
    key: "shaker",
    label: "Shaker",
    description: "Purple Club shaker",
  },
  {
    key: "bodyAssessment",
    label: "Body Assessment",
    description: "Body assessment benefit",
  },
  {
    key: "purpleBag",
    label: "Purple Bag",
    description: "Purple Club bag",
  },
  {
    key: "purplePledge",
    label: "Purple Pledge",
    description: "Purple Pledge benefit",
  },
];

function getId(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return String(value._id || value.id || "");
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getBenefitStatus(attendee, key) {
  const benefit = attendee?.benefits?.[key];

  if (!benefit) return "NOT_GIVEN";

  if (typeof benefit === "string") {
    return benefit.toUpperCase();
  }

  return String(
    benefit.status ||
      (benefit.confirmed
        ? "CONFIRMED"
        : benefit.given
          ? "PENDING_CONFIRMATION"
          : "NOT_GIVEN")
  ).toUpperCase();
}

function getStatusLabel(status) {
  switch (status) {
    case "CONFIRMED":
      return "Confirmed by member";

    case "PENDING_CONFIRMATION":
      return "Awaiting confirmation";

    default:
      return "Not distributed";
  }
}

function getStatusClasses(status) {
  if (status === "CONFIRMED") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (status === "PENDING_CONFIRMATION") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  return "border-gray-200 bg-gray-50 text-gray-500";
}

export default function DistributeKitPage({ eventId, onBack }) {
  const [event, setEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [submitting, setSubmitting] = useState("");
  const [expanded, setExpanded] = useState(null);

  const loadData = useCallback(
    async (silent = false) => {
      if (!eventId) {
        setPageError("Event ID is missing.");
        setLoading(false);
        return;
      }

      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setPageError("");
      setNotice("");

      try {
        const response = await fetch(
          `${API}/${eventId}/benifits`,
          {
            method: "GET",
            cache: "no-store",
            credentials: "include",
          }
        );

        const data = await response.json().catch(() => ({}));

        if (
          response.status === 401 ||
          response.status === 403 ||
          data.authorized === false
        ) {
          throw new Error(
            data.message ||
              "You are not authorised to access this page."
          );
        }

        if (!response.ok || data.success !== true) {
          throw new Error(
            data.message || "Unable to load attendees."
          );
        }

        setEvent(data.event || null);

        setAttendees(
          Array.isArray(data.attendees)
            ? data.attendees
            : []
        );
      } catch (error) {
        console.error(
          "[BENEFIT DISTRIBUTION]",
          error
        );

        setPageError(
          error.message || "Unable to load event details."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [eventId]
  );

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const distributeBenefit = async (attendee, benefit) => {
    const memberId = getId(
      attendee.memberId || attendee._id
    );

    const membershipId = getId(attendee.membershipId);

    if (!memberId || !membershipId) {
      setPageError(
        "Member or membership information is missing."
      );
      return;
    }

    const actionKey = `${memberId}-${benefit.key}`;

    if (submitting) return;

    setSubmitting(actionKey);
    setPageError("");
    setNotice("");

    try {
      const response = await fetch(
        `${API}/${eventId}/benifits`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          cache: "no-store",
          body: JSON.stringify({
            memberId,
            membershipId,
            item: benefit.key,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success !== true) {
        throw new Error(
          data.message ||
            "Unable to mark benefit as given."
        );
      }

      setNotice(
        `${benefit.label} marked as given. Waiting for member confirmation.`
      );

      await loadData(true);
    } catch (error) {
      setPageError(
        error.message || "Something went wrong."
      );
    } finally {
      setSubmitting("");
    }
  };

  const filteredAttendees = useMemo(() => {
    const query = search.trim().toLowerCase();

    return attendees.filter((attendee) => {
      const name = String(
        attendee.name ||
          attendee.member?.name ||
          attendee.user?.name ||
          ""
      ).toLowerCase();

      const email = String(
        attendee.email ||
          attendee.member?.email ||
          ""
      ).toLowerCase();

      const phone = String(
        attendee.phone ||
          attendee.member?.phone ||
          ""
      ).toLowerCase();

      const matchesSearch =
        !query ||
        name.includes(query) ||
        email.includes(query) ||
        phone.includes(query);

      if (!matchesSearch) return false;

      const eligibleBenefits = BENEFITS.filter(
        (benefit) =>
          attendee.eligibleBenefits?.[benefit.key] === true
      );

      if (filter === "ALL") return true;

      if (filter === "PENDING") {
        return eligibleBenefits.some(
          (benefit) =>
            getBenefitStatus(attendee, benefit.key) ===
            "PENDING_CONFIRMATION"
        );
      }

      if (filter === "CONFIRMED") {
        return eligibleBenefits.some(
          (benefit) =>
            getBenefitStatus(attendee, benefit.key) ===
            "CONFIRMED"
        );
      }

      if (filter === "NOT_GIVEN") {
        return eligibleBenefits.some(
          (benefit) =>
            getBenefitStatus(attendee, benefit.key) ===
            "NOT_GIVEN"
        );
      }

      return true;
    });
  }, [attendees, search, filter]);

  const totals = useMemo(() => {
    let eligible = 0;
    let confirmed = 0;
    let pending = 0;
    let notGiven = 0;

    attendees.forEach((attendee) => {
      BENEFITS.forEach((benefit) => {
        if (
          attendee.eligibleBenefits?.[benefit.key] !== true
        ) {
          return;
        }

        eligible++;

        const status = getBenefitStatus(
          attendee,
          benefit.key
        );

        if (status === "CONFIRMED") {
          confirmed++;
        } else if (status === "PENDING_CONFIRMATION") {
          pending++;
        } else {
          notGiven++;
        }
      });
    });

    return {
      attendees: attendees.length,
      eligible,
      confirmed,
      pending,
      notGiven,
    };
  }, [attendees]);

  if (loading) {
    return (
      <main className="flex min-h-[400px] items-center justify-center bg-[#faf9fc] text-sm text-gray-500">
        <LoaderCircle
          size={20}
          className="mr-2 animate-spin text-[#6a3f9e]"
        />
        Loading benefit distribution...
      </main>
    );
  }

  if (pageError && !event && attendees.length === 0) {
    return (
      <main className="flex min-h-[400px] items-center justify-center bg-[#faf9fc] p-4">
        <section className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <ShieldAlert
            size={32}
            className="mx-auto mb-4 text-red-500"
          />

          <h1 className="text-xl font-semibold text-gray-900">
            Unable to access page
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {pageError}
          </p>

          <button
            onClick={() => void loadData()}
            className="mt-5 rounded-lg bg-[#6a3f9e] px-5 py-2.5 text-sm font-medium text-white"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen  px-4 py-6 font-sans text-[#252525] sm:px-6 lg:px-10 lg:py-9">
      <div className="">

        {/* HEADER */}
        <div className="mb-7">
          <button
            onClick={() => {
              if (onBack) {
                onBack();
              } else {
                window.history.back();
              }
            }}
            className="mb-5 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#6a3f9e]"
          >
            <ArrowLeft size={16} />
            Back to events
          </button>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#6a3f9e]">
                <Package size={15} />
                Operations / Benefit distribution
              </div>

              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Distribute member benefits
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Record distributed benefits and track member confirmations.
              </p>

              {event && (
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    {formatDate(event.date)}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} />
                    {event.location || "Location not set"}
                  </span>

                  {event.club?.name && (
                    <span className="rounded-md bg-[#f3eef8] px-2.5 py-1 font-medium text-[#6a3f9e]">
                      {event.club.name}
                    </span>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => void loadData(true)}
              disabled={refreshing}
              className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-[#e5e5e2] bg-white px-4 text-sm font-medium transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* ALERTS */}
        {pageError && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            <AlertCircle
              size={17}
              className="mt-0.5 shrink-0"
            />
            {pageError}
          </div>
        )}

        {notice && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700">
            <CheckCircle2
              size={17}
              className="mt-0.5 shrink-0"
            />
            {notice}
          </div>
        )}

        {/* SUMMARY */}
        <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <SummaryCard
            icon={<Users size={19} />}
            label="Checked-in members"
            value={totals.attendees}
            color="purple"
          />

          <SummaryCard
            icon={<Package size={19} />}
            label="Eligible benefits"
            value={totals.eligible}
            color="blue"
          />

          <SummaryCard
            icon={<CheckCircle2 size={19} />}
            label="Member confirmed"
            value={totals.confirmed}
            color="green"
          />

          <SummaryCard
            icon={<Clock3 size={19} />}
            label="Awaiting confirmation"
            value={totals.pending}
            color="amber"
          />
        </section>

        {/* ATTENDEES */}
        <section className="overflow-hidden rounded-xl border border-[#e5e5e2] bg-white shadow-sm">

          <div className="flex flex-col gap-4 border-b border-[#eeeeeb] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">
                Event attendees
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                {filteredAttendees.length} of {attendees.length} attendees
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email or phone..."
                className="h-10 w-full rounded-lg border border-[#e5e5e2] bg-[#fafaf9] pl-9 pr-3 text-sm outline-none focus:border-[#6a3f9e] focus:ring-2 focus:ring-[#6a3f9e]/10"
              />
            </div>
          </div>

          {/* FILTERS */}
          <div className="flex flex-wrap gap-2 border-b border-[#eeeeeb] px-4 py-3">
            {[
              ["ALL", "All attendees"],
              ["NOT_GIVEN", "Not distributed"],
              ["PENDING", "Pending confirmation"],
              ["CONFIRMED", "Confirmed"],
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                  filter === value
                    ? "bg-[#6a3f9e] text-white"
                    : "bg-gray-50 text-gray-600 hover:bg-[#f3eef8] hover:text-[#6a3f9e]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ATTENDEE LIST */}
          {filteredAttendees.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <Users
                size={30}
                className="mb-3 text-[#6a3f9e]"
              />

              <h3 className="font-medium">
                {search || filter !== "ALL"
                  ? "No matching attendees"
                  : "No checked-in attendees"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-gray-400">
                Attendees who successfully check in for this event will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#f0f0ed]">
              {filteredAttendees.map((attendee, index) => {
                const memberId = getId(
                  attendee.memberId || attendee._id
                );

                const name =
                  attendee.name ||
                  attendee.member?.name ||
                  attendee.user?.name ||
                  "Member";

                const eligibleBenefits = BENEFITS.filter(
                  (benefit) =>
                    attendee.eligibleBenefits?.[benefit.key] === true
                );

                const confirmedCount = eligibleBenefits.filter(
                  (benefit) =>
                    getBenefitStatus(attendee, benefit.key) === "CONFIRMED"
                ).length;

                const pendingCount = eligibleBenefits.filter(
                  (benefit) =>
                    getBenefitStatus(attendee, benefit.key) ===
                    "PENDING_CONFIRMATION"
                ).length;

                const isExpanded = expanded === memberId;

                return (
                  <div
                    key={memberId || index}
                    className="p-4 sm:p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f3eef8] text-[#6a3f9e]">
                          <UserRound size={20} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold">
                            {name}
                          </h3>

                          <p className="mt-1 truncate text-xs text-gray-400">
                            {attendee.email ||
                              attendee.member?.email ||
                              attendee.phone ||
                              attendee.member?.phone ||
                              "Member"}
                          </p>

                          <p className="mt-1 text-[11px] text-gray-400">
                            {eligibleBenefits.length} eligible benefits
                          </p>
                          {attendee.eligibleBenefits?.tshirt && (
  <p className="mt-1.5">
    <span
      className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
        attendee.tshirtSize
          ? "bg-[#6a3f9e] text-white"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      {attendee.tshirtSize
        ? `T-shirt size: ${attendee.tshirtSize}`
        : "Size not selected"}
    </span>
  </p>
)}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                          {confirmedCount} confirmed
                        </span>

                        {pendingCount > 0 && (
                          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                            {pendingCount} pending
                          </span>
                        )}

                        <button
                          onClick={() =>
                            setExpanded(
                              isExpanded ? null : memberId
                            )
                          }
                          className="ml-auto inline-flex h-9 items-center gap-2 rounded-lg border border-[#6a3f9e]/20 bg-[#f3eef8] px-3 text-xs font-medium text-[#6a3f9e] hover:bg-[#e9def3]"
                        >
                          <Gift size={15} />
                          {isExpanded
                            ? "Hide benefits"
                            : "Manage benefits"}
                        </button>
                      </div>
                    </div>

                    {/* BENEFITS */}
                    {isExpanded && (
                      <div className="mt-4 rounded-xl border border-[#eeeeeb] bg-[#fcfbfd] p-3 sm:p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                            Eligible member benefits
                          </h4>

                          <span className="text-[11px] text-gray-400">
                            {eligibleBenefits.length} items
                          </span>
                        </div>

                        {eligibleBenefits.length === 0 ? (
                          <p className="rounded-lg bg-white p-4 text-center text-sm text-gray-400">
                            No eligible benefits found for this membership.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {eligibleBenefits.map((benefit) => {
                              const status = getBenefitStatus(
                                attendee,
                                benefit.key
                              );

                              const actionKey = `${memberId}-${benefit.key}`;

                              const isSubmitting =
                                submitting === actionKey;

                              return (
                                <div
                                  key={benefit.key}
                                  className="flex flex-col gap-3 rounded-lg border border-[#eeeeeb] bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                                >
                                  <div className="flex items-center gap-3">
                                    <div
                                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                        status === "CONFIRMED"
                                          ? "bg-emerald-50 text-emerald-600"
                                          : status === "PENDING_CONFIRMATION"
                                            ? "bg-amber-50 text-amber-600"
                                            : "bg-gray-50 text-gray-500"
                                      }`}
                                    >
                                      {status === "CONFIRMED" ? (
                                        <CheckCircle2 size={18} />
                                      ) : status === "PENDING_CONFIRMATION" ? (
                                        <Clock3 size={18} />
                                      ) : (
                                        <Circle size={18} />
                                      )}
                                    </div>

                                    <div>
                                     <p className="text-sm font-medium">
  {benefit.label}
  {benefit.key === "tshirt" && (
    <span className="ml-2 rounded-md bg-[#c6f432] px-2 py-0.5 text-xs font-bold text-[#1d0636]">
      {attendee.tshirtSize || "No size"}
    </span>
  )}
</p>

                                      <p className="mt-0.5 text-[11px] text-gray-400">
                                        {benefit.description}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${getStatusClasses(status)}`}
                                    >
                                      {getStatusLabel(status)}
                                    </span>

                                    {status === "NOT_GIVEN" && (
                                      <button
                                        onClick={() =>
                                          void distributeBenefit(
                                            attendee,
                                            benefit
                                          )
                                        }
                                        disabled={!!submitting}
                                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#6a3f9e] px-3 text-xs font-medium text-white transition hover:bg-[#573183] disabled:cursor-not-allowed disabled:opacity-50"
                                      >
                                        {isSubmitting ? (
                                          <LoaderCircle
                                            size={14}
                                            className="animate-spin"
                                          />
                                        ) : (
                                          <Check size={14} />
                                        )}

                                        Mark as given
                                      </button>
                                    )}

                                    {status === "PENDING_CONFIRMATION" && (
                                      <span className="text-[11px] text-amber-600">
                                        Waiting for member
                                      </span>
                                    )}

                                    {status === "CONFIRMED" && (
                                      <span className="text-[11px] font-medium text-emerald-600">
                                        Receipt verified
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <p className="mt-3 text-[11px] leading-5 text-gray-400">
                          Marking a benefit as given does not confirm receipt.
                          The member must independently confirm it from their account.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-col gap-2 border-t border-[#eeeeeb] bg-[#fafaf9] px-4 py-3 text-[11px] text-gray-400 sm:flex-row sm:items-center sm:justify-between">
            <span>Access is verified by the server.</span>
            <span>Purple Club · Benefit distribution</span>
          </div>
        </section>
      </div>
    </main>
  );
}

function SummaryCard({ icon, label, value, color }) {
  const colors = {
    purple: "bg-[#f3eef8] text-[#6a3f9e]",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-xl border border-[#e5e5e2] bg-white p-4 shadow-sm">
      <div
        className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${colors[color]}`}
      >
        {icon}
      </div>

      <p className="text-2xl font-semibold tabular-nums">
        {value}
      </p>

      <p className="mt-1 text-xs text-gray-400">
        {label}
      </p>
    </div>
  );
}
