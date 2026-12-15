import { prisma } from "./prisma";
import { FeeStatus } from "@prisma/client";

function computeStatus(balance: number, netFee: number): FeeStatus {
  if (balance <= 0) return FeeStatus.PAID;
  if (balance < netFee) return FeeStatus.PARTIAL;
  return FeeStatus.UNPAID;
}

export async function seedIfEmpty() {
  if (!process.env.DATABASE_URL) {
    console.warn("DATABASE_URL is not set; skipping automatic seed.");
    return;
  }
  const existing = await prisma.fee_accounts.count();
  if (existing > 0) return;

  const accounts = [
    { student_id: "STU-1001", student_name: "Ahmed Khan", course_name: "Web Development", total_fee: 25000, discount: 2000, payments: [5000, 5000] },
    { student_id: "STU-1002", student_name: "Fatima Ali", course_name: "Graphic Design", total_fee: 18000, discount: 0, payments: [9000] },
    { student_id: "STU-1003", student_name: "Hassan Raza", course_name: "Digital Marketing", total_fee: 15000, discount: 1500, payments: [] },
    { student_id: "STU-1004", student_name: "Ayesha Siddiqui", course_name: "Data Analytics", total_fee: 30000, discount: 3000, payments: [12000, 8000] },
    { student_id: "STU-1005", student_name: "Bilal Ahmed", course_name: "Python Programming", total_fee: 22000, discount: 0, payments: [22000] },
  ];

  for (let i = 0; i < accounts.length; i++) {
    const a = accounts[i];
    const netFee = a.total_fee - a.discount;
    const paid = a.payments.reduce((sum, p) => sum + p, 0);
    const balance = netFee - paid;
    const status = computeStatus(balance, netFee);

    await prisma.fee_accounts.create({
      data: {
        student_id: a.student_id,
        student_name: a.student_name,
        course_name: a.course_name,
        total_fee: a.total_fee,
        discount: a.discount,
        net_fee: netFee,
        paid,
        balance,
        status,
        payments: {
          create: a.payments.map((amount, idx) => ({
            receipt_no: `RCP-${String(i + 1).padStart(4, "0")}-${String(idx + 1).padStart(2, "0")}`,
            amount,
            method: idx === 0 ? "CASH" : "BANK",
            reference_no: idx === 0 ? null : `REF-${i + 1}-${idx + 1}`,
            paid_at: new Date(Date.now() - (accounts.length - i) * 86400000 - idx * 3600000),
          })),
        },
      },
    });
  }
}
