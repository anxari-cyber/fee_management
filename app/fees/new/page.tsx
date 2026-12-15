"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createFeeAccount } from "@/lib/actions";

export default function NewFeeAccountPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setPending(true);
    try {
      await createFeeAccount(formData);
      router.push("/fees");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
        <Link href="/fees" className="hover:text-teal-600">
          Fee Accounts
        </Link>
        <span>/</span>
        <span className="text-gray-900">New Account</span>
      </div>

      <h1 className="mb-6 text-2xl font-bold text-gray-800">Create Fee Account</h1>

      <form
        action={handleSubmit}
        className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        {error && (
          <div className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="student_id" className="mb-1 block text-sm font-medium text-gray-700">
              Student ID <span className="text-rose-500">*</span>
            </label>
            <input
              id="student_id"
              name="student_id"
              type="text"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>
          <div>
            <label htmlFor="student_name" className="mb-1 block text-sm font-medium text-gray-700">
              Student Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="student_name"
              name="student_name"
              type="text"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="course_name" className="mb-1 block text-sm font-medium text-gray-700">
            Course Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="course_name"
            name="course_name"
            type="text"
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="total_fee" className="mb-1 block text-sm font-medium text-gray-700">
              Total Fee (PKR) <span className="text-rose-500">*</span>
            </label>
            <input
              id="total_fee"
              name="total_fee"
              type="number"
              min={1}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>
          <div>
            <label htmlFor="discount" className="mb-1 block text-sm font-medium text-gray-700">
              Discount (PKR)
            </label>
            <input
              id="discount"
              name="discount"
              type="number"
              min={0}
              defaultValue={0}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/fees"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:opacity-60"
          >
            {pending ? "Creating..." : "Create Account"}
          </button>
        </div>
      </form>
    </div>
  );
}
