import { promises as fs, Dirent } from "fs";
import path from "path";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { seedIfEmpty } from "./seed";

const MIGRATIONS_DIR = path.join(process.cwd(), "prisma", "migrations");

const CONNECTION_ERROR_CODES = new Set([
  "P1001",
  "P1002",
  "P1008",
  "P1017",
]);

function isConnectionError(error: unknown): boolean {
  return (
    (error instanceof Prisma.PrismaClientInitializationError ||
      error instanceof Prisma.PrismaClientKnownRequestError) &&
    CONNECTION_ERROR_CODES.has((error as { code?: string }).code || "")
  );
}

async function withConnectionRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (isConnectionError(error)) {
      console.warn("Database connection failed, retrying once after 2s...");
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return await fn();
    }
    throw error;
  }
}

async function readMigrationStatements(): Promise<string[]> {
  let entries: Dirent[];
  try {
    entries = await fs.readdir(MIGRATIONS_DIR, { withFileTypes: true });
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code === "ENOENT") {
      console.warn("No prisma/migrations directory found; skipping SQL migrations.");
      return [];
    }
    throw error;
  }

  const dirs = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  const statements: string[] = [];
  for (const dir of dirs) {
    const filePath = path.join(MIGRATIONS_DIR, dir, "migration.sql");
    const sql = await fs.readFile(filePath, "utf-8");
    statements.push(...splitStatements(sql));
  }
  return statements;
}

function splitStatements(sql: string): string[] {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"))
    .map((s) => s + ";");
}

function isDuplicateObjectError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2010") {
    const metaCode = (error.meta as { code?: string })?.code;
    if (metaCode === "42710") return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  return message.includes("42710");
}

async function runMigrations(): Promise<void> {
  const statements = await readMigrationStatements();
  if (statements.length === 0) return;

  await withConnectionRetry(async () => {
    for (const statement of statements) {
      try {
        await prisma.$executeRawUnsafe(statement);
      } catch (error) {
        if (isDuplicateObjectError(error)) {
          // Object already exists (e.g. enum); keep applying the rest.
          continue;
        }
        throw error;
      }
    }
    console.log("Database migrations applied.");
  });
}

export async function prepareDatabase(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    console.warn(
      "DATABASE_URL is not set. Add a PostgreSQL connection string in the workspace Secrets panel to use the fee module."
    );
    return;
  }

  await runMigrations();
  await withConnectionRetry(() => seedIfEmpty());
}
