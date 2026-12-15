import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPkr } from "@/lib/money";

export const revalidate = 0;
export const dynamic = "force-dynamic";

export default async function ReceiptPage({
  params,
}: {
  params: { id: string };
}) {
  const payment = await prisma.fee_payments.findUnique({
    where: { id: params.id },
    include: { fee_account: true },
  });

  if (!payment) notFound();

  const account = payment.fee_account;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/fees" className="hover:text-teal-600">
            Fee Accounts
          </Link>
          <span>/</span>
          <Link href={`/fees/${account.id}`} className="hover:text-teal-600">
            Account
          </Link>
          <span>/</span>
          <span className="text-gray-900">Receipt</span>
        </div>
        <button
          onClick={() => window.print()}
          className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
        >
          Print Receipt
        </button>
      </div>

      <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-teal-700">Training Institute</h1>
          <p className="text-sm text-gray-500">Fee Payment Receipt</p>
        </div>

        <div className="mb-6 flex items-center justify-between border-b border-dashed border-gray-300 pb-4">
          <div>
            <p className="text-sm text-gray-500">Receipt No</p>
            <p className="text-lg font-bold text-gray-800">{payment.receipt_no}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Date</p>
            <p className="font-medium text-gray-800">{new Date(payment.paid_at).toLocaleDateString("en-PK")}</p>
          </div>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Student Name</p>
            <p className="font-medium text-gray-800">{account.student_name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Student ID</p>
            <p className="font-medium text-gray-800">{account.student_id}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Course</p>
            <p className="font-medium text-gray-800">{account.course_name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Payment Method</p>
            <p className="font-medium text-gray-800">{payment.method}</p>
          </div>
        </div>

        <div className="mb-6 rounded-lg bg-gray-50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Amount Paid</span>
            <span className="text-2xl font-bold text-emerald-600">{formatPkr(payment.amount)}</span>
          </div>
          {payment.reference_no && (
            <div className="mt-2 text-sm text-gray-500">Reference: {payment.reference_no}</div>
          )}
        </div>

        <div className="space-y-2 border-t border-gray-200 pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Net Fee</span>
            <span className="font-medium text-gray-800">{formatPkr(account.net_fee)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Total Paid</span>
            <span className="font-medium text-emerald-600">{formatPkr(account.paid)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Balance</span>
            <span className="font-medium text-rose-600">{formatPkr(account.balance)}</span>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-gray-400">
          Thank you for your payment.
        </div>
      </div>
    </div>
  );
}
