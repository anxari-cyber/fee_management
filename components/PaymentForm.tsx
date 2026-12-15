"use client";

import { useState } from "react";
import { addPayment } from "@/lib/actions";
import { PaymentMethod } from "@prisma/client";

export default function PaymentForm({
  accountId,
  balance,
  methods,
}: {
  accountId: string;
  balance: number;
  methods: PaymentMethod[];
}) {
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const isCash = method === "CASH";

  async function handleSubmit(formData: FormData) {
    setError(null);
    setPending(true);
    try {
      await addPayment(formData);
      (document.getElementById("payment-form") as HTMLFormElement | null)?.reset();
      setMethod("CASH");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  if (balance <= 0) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-700">
        This account is fully paid. No further payments can be added.
      </div>
    );
  }

  return (
    <form id="payment-form" action={handleSubmit} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
      <input type="hidden" name="fee_account_id" value={accountId} />

      <div>
        <label htmlFor="amount" className="mb-1 block text-sm font-medium text-gray-700">
          Amount (PKR)
        </label>
        <input
          id="amount"
          name="amount"
          type="number"
          min={1}
          max={balance}
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        />
        <p className="mt-1 text-xs text-gray-500">Maximum allowed: PKR {balance.toLocaleString("en-PK")}</p>
      </div>

      <div>
        <label htmlFor="method" className="mb-1 block text-sm font-medium text-gray-700">
          Payment Method
        </label>
        <select
          id="method"
          name="method"
          value={method}
          onChange={(e) => setMethod(e.target.value as PaymentMethod)}
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        >
          {methods.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="reference_no" className="mb-1 block text-sm font-medium text-gray-700">
          Reference Number {!isCash && <span className="text-rose-500">*</span>}
        </label>
        <input
          id="reference_no"
          name="reference_no"
          type="text"
          required={!isCash}
          disabled={isCash}
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 disabled:bg-gray-100 disabled:text-gray-400"
        />
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:opacity-60"
      >
        {pending ? "Recording..." : "Record Payment"}
      </button>
    </form>
  );
}
