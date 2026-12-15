import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPkr } from "@/lib/money";
import StatusBadge from "@/components/StatusBadge";
import PaymentForm from "@/components/PaymentForm";
import { PaymentMethod } from "@prisma/client";

export const revalidate = 0;
export const dynamic = "force-dynamic";

export default async function FeeAccountDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const account = await prisma.fee_accounts.findUnique({
    where: { id: params.id },
    include: { payments: { orderBy: { paid_at: "desc" } } },
  });

  if (!account) notFound();

  return (
    <div className="space-y-6">
      <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
        <Link href="/fees" className="hover:text-teal-600">
          Fee Accounts
        </Link>
        <span>/</span>
        <span className="text-gray-900">Account Details</span>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{account.student_name}</h1>
          <p className="text-sm text-gray-500">
            {account.student_id} · {account.course_name}
          </p>
        </div>
        <StatusBadge status={account.status} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Fee</p>
          <p className="mt-1 text-xl font-bold text-gray-800">{formatPkr(account.total_fee)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Discount</p>
          <p className="mt-1 text-xl font-bold text-gray-800">{formatPkr(account.discount)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Net Fee</p>
          <p className="mt-1 text-xl font-bold text-teal-600">{formatPkr(account.net_fee)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Balance</p>
          <p className="mt-1 text-xl font-bold text-rose-600">{formatPkr(account.balance)}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-3 text-lg font-semibold text-gray-800">Payment History</h2>
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Receipt
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Method
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Reference
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {account.payments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                        No payments recorded yet.
                      </td>
                    </tr>
                  ) : (
                    account.payments.map((payment) => (
                      <tr key={payment.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-teal-700">
                          <Link href={`/fees/receipt/${payment.id}`} className="hover:underline">
                            {payment.receipt_no}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {new Date(payment.paid_at).toLocaleDateString("en-PK")}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">{payment.method}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{payment.reference_no || "—"}</td>
                        <td className="px-4 py-3 text-right text-sm font-semibold text-emerald-600">
                          {formatPkr(payment.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-lg font-semibold text-gray-800">Add Payment</h2>
          <PaymentForm accountId={account.id} balance={account.balance} methods={Object.values(PaymentMethod)} />
        </div>
      </div>
    </div>
  );
}
