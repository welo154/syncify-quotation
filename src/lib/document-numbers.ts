import { prisma } from "@/lib/prisma";

export type DocumentNumberKind = "quote" | "invoice";

function prefixFor(kind: DocumentNumberKind) {
  return kind === "quote" ? "SYN" : "INV";
}

function lockKey(kind: DocumentNumberKind, year: number) {
  // Stable 32-bit advisory lock key per kind+year.
  const base = kind === "quote" ? 710_001 : 710_002;
  return base * 10_000 + (year % 10_000);
}

export function formatDocumentNumber(kind: DocumentNumberKind, year: number, n: number) {
  return `${prefixFor(kind)}-${year}-${String(n).padStart(3, "0")}`;
}

function tableFor(kind: DocumentNumberKind) {
  return kind === "quote"
    ? { table: `studio."Quote"`, column: `"quoteNumber"` }
    : { table: `studio."Invoice"`, column: `"invoiceNumber"` };
}

/**
 * Allocates the next number for this year. The counter is always moved past the
 * highest number already stored, so documents imported or created outside the
 * counter (legacy data, manual edits) can never cause a duplicate.
 */
export async function allocateDocumentNumber(kind: DocumentNumberKind) {
  const year = new Date().getFullYear();
  const prefix = prefixFor(kind);
  const { table, column } = tableFor(kind);
  const pattern = `^${prefix}-${year}-[0-9]+$`;

  const rows = await prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(`SELECT pg_advisory_xact_lock($1)`, lockKey(kind, year));
    const existing = await tx.$queryRawUnsafe<{ maxValue: number | null }[]>(
      `SELECT MAX(CAST(SUBSTRING(${column} FROM '[0-9]+$') AS INTEGER)) AS "maxValue"
         FROM ${table}
        WHERE ${column} ~* $1`,
      pattern
    );
    const maxExisting = Number(existing[0]?.maxValue ?? 0) || 0;
    return tx.$queryRaw<{ lastValue: number }[]>`
      INSERT INTO studio."DocumentNumberCounter" (kind, year, "lastValue")
      VALUES (${kind}, ${year}, ${maxExisting + 1})
      ON CONFLICT (kind, year)
      DO UPDATE SET "lastValue" = GREATEST(
        studio."DocumentNumberCounter"."lastValue" + 1,
        ${maxExisting + 1}
      )
      RETURNING "lastValue"
    `;
  });

  const n = Number(rows[0]?.lastValue ?? 0);
  if (!Number.isFinite(n) || n < 1) {
    throw new Error(`Failed to allocate ${prefix} number`);
  }
  return formatDocumentNumber(kind, year, n);
}

/** True when a Prisma error is a unique-constraint clash (P2002). */
export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: string }).code === "P2002"
  );
}

/**
 * Runs create() with a freshly allocated number, retrying with a new number if
 * another document already took it.
 */
export async function createWithDocumentNumber<T>(
  kind: DocumentNumberKind,
  create: (number: string) => Promise<T>,
  attempts = 5
): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i += 1) {
    const number = await allocateDocumentNumber(kind);
    try {
      return await create(number);
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
      lastError = error;
    }
  }
  throw lastError;
}
