"use server";

import { revalidatePath } from "next/cache";
import { FeeStatus, PaymentMethod, Prisma } from "@prisma/client";
import { prisma } from "./prisma";

function computeStatus(balance: number, netFee: number): FeeStatus {
  if (balance <= 0) return FeeStatus.PAID;
  if (balance < netFee) return FeeStatus.PARTIAL;
  return FeeStatus.UNPAID;
}

export async function createFeeAccount(formData: FormData) {
  const studentId = String(formData.get("student_id") || "").trim();
  const studentName = String(formData.get("student_name") || "").trim();
  const courseName = String(formData.get("course_name") || "").trim();
  const totalFee = Number(formData.get("total_fee"));
  const discount = Number(formData.get("discount") || 0);

  if (!studentId || !studentName || !courseName || isNaN(totalFee) || totalFee <= 0) {
    throw new Error("Please fill all required fields with valid values.");
  }

  const netFee = totalFee - discount;
  if (netFee < 0) throw new Error("Discount cannot be greater than total fee.");

  await prisma.fee_accounts.create({
    data: {
      student_id: studentId,
      student_name: studentName,
      course_name: courseName,
      total_fee: totalFee,
      discount,
      net_fee: netFee,
      paid: 0,
      balance: netFee,
      status: FeeStatus.UNPAID,
    },
  });

  revalidatePath("/fees");
}

export async function addPayment(formData: FormData) {
  const accountId = String(formData.get("fee_account_id"));
  const amount = Number(formData.get("amount"));
  const method = String(formData.get("method")) as PaymentMethod;
  const referenceNo = String(formData.get("reference_no") || "").trim() || null;

  if (!accountId || isNaN(amount) || amount <= 0) {
    throw new Error("Invalid payment amount.");
  }

  if (!Object.values(PaymentMethod).includes(method)) {
    throw new Error("Invalid payment method.");
  }

  if (method !== "CASH" && !referenceNo) {
    throw new Error("Reference number is required for non-cash payments.");
  }

  const account = await prisma.fee_accounts.findUnique({
    where: { id: accountId },
  });

  if (!account) throw new Error("Fee account not found.");
  if (amount > account.balance) throw new Error("Payment cannot exceed the remaining balance.");

  const lastPayment = await prisma.fee_payments.findFirst({
    orderBy: { receipt_no: "desc" },
  });

  let nextNumber = 1;
  if (lastPayment) {
    const match = lastPayment.receipt_no.match(/RCP-(\d+)/);
    if (match) nextNumber = parseInt(match[1], 10) + 1;
  }
  const receiptNo = `RCP-${String(nextNumber).padStart(4, "0")}`;

  const newPaid = account.paid + amount;
  const newBalance = account.net_fee - newPaid;
  const newStatus = computeStatus(newBalance, account.net_fee);

  await prisma.$transaction([
    prisma.fee_payments.create({
      data: {
        receipt_no: receiptNo,
        fee_account_id: accountId,
        amount,
        method,
        reference_no: referenceNo,
      },
    }),
    prisma.fee_accounts.update({
      where: { id: accountId },
      data: {
        paid: newPaid,
        balance: newBalance,
        status: newStatus,
      },
    }),
  ]);

  revalidatePath(`/fees/${accountId}`);
  revalidatePath("/fees");
}

export type AccountWithPayments = Prisma.fee_accountsGetPayload<{
  include: { payments: true };
}>;
