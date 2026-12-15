import type { Metadata } from "next";
import "./globals.css";
import { seedIfEmpty } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Fee Management",
  description: "Training institute fee management module",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let dbError: string | null = null;

  if (!process.env.DATABASE_URL) {
    dbError = "DATABASE_URL is not set. Add a PostgreSQL connection string in the workspace Secrets panel to use the fee module.";
  } else {
    try {
      await seedIfEmpty();
    } catch (e) {
      dbError = e instanceof Error ? e.message : "Could not connect to the database.";
    }
  }

  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="bg-teal-600 text-white shadow">
          <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
            <a href="/fees" className="text-xl font-semibold tracking-tight">
              Fee Management
            </a>
            <span className="text-sm opacity-90">Training Institute</span>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">
          {dbError ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-amber-900 shadow-sm">
              <h2 className="text-lg font-semibold">Database configuration required</h2>
              <p className="mt-2 text-sm">{dbError}</p>
            </div>
          ) : (
            children
          )}
        </main>
      </body>
    </html>
  );
}
