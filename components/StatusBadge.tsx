import { FeeStatus } from "@prisma/client";

export default function StatusBadge({ status }: { status: FeeStatus }) {
  const styles = {
    PAID: "bg-emerald-100 text-emerald-700",
    PARTIAL: "bg-amber-100 text-amber-700",
    UNPAID: "bg-rose-100 text-rose-700",
  };

  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}
