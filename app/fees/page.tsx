import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPkr } from "@/lib/money";
import StatusBadge from "@/components/StatusBadge";

export const revalidate = 0;
export const dynamic = "force-dynamic";

export default async function FeesPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = searchParams.q || "";

  const accounts = await prisma.fee_accounts.findMany({
    where: {
      OR: [
        { student_name: { contains: q, mode: "insensitive" } },
        { student_id: { contains: q, mode: "insensitive" } },
        { course_name: { contains: q, mode: "insensitive" } },
      ],
    },
    orderBy: { created_at: "desc" },
  });

  const totals = await prisma.fee_accounts.aggregate({
    _sum: { paid: true, balance: true },
  });

  const totalCollected = totals._sum.paid || 0;
  const totalPending = totals._sum.balance || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Fee Accounts</h1>
        <Link
          href="/fees/new"
          className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
        >
          + New Fee Account
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Collected</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{formatPkr(totalCollected)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Pending</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">{formatPkr(totalPending)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Accounts</p>
          <p className="mt-1 text-2xl font-bold text-teal-600">{accounts.length}</p>
        </div>
      </div>

      <form className="flex gap-2" action="/fees" method="GET">
        <label htmlFor="search" className="sr-only">
          Search accounts
        </label>
        <input
          id="search"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search by student, ID or course..."
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        />
        <button
          type="submit"
          className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
        >
          Search
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Student
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Course
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Net Fee
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Paid
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Balance
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {accounts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    No fee accounts found.
                  </td>
                </tr>
              ) : (
                accounts.map((account) => (
                  <tr key={account.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link href={`/fees/${account.id}`} className="block text-teal-700 hover:underline">
                        <div className="font-medium text-gray-900">{account.student_name}</div>
                        <div className="text-xs text-gray-500">{account.student_id}</div>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{account.course_name}</td>
                    <td className="px-4 py-3 text-right text-sm text-gray-700">{formatPkr(account.net_fee)}</td>
                    <td className="px-4 py-3 text-right text-sm text-emerald-600">{formatPkr(account.paid)}</td>
                    <td className="px-4 py-3 text-right text-sm text-rose-600">{formatPkr(account.balance)}</td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge status={account.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
