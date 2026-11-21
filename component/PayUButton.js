
"use client";

import { useRef, useState } from "react";

export default function PayUButton({ productId, customer }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Keep the same key when retrying the same request
  const requestId = useRef(null);

  const handlePayment = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setError("");

      if (!requestId.current) {
        requestId.current = crypto.randomUUID();
      }

      const response = await fetch("/api/payment/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": requestId.current,
        },
        body: JSON.stringify({
          productId,
          ...customer,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Payment initiation failed"
        );
      }

      if (!data.checkoutUrl) {
        throw new Error("Payment checkout URL missing");
      }

      window.location.href = data.checkoutUrl;

    } catch (err) {
      setError(err.message || "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handlePayment}
        disabled={loading}
        className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
      >
        {loading ? "Redirecting to PayU..." : "Pay Now"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
