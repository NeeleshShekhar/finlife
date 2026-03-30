// ────────────────────────────────────────────────────────────────────────────
// CSV bank statement parser — auto-detects column format, normalizes rows
// ────────────────────────────────────────────────────────────────────────────

import Papa from "papaparse";
import { categorizeTransaction, extractMerchantName } from "./categorize";

// ── Types ────────────────────────────────────────────────────────────────────

interface RawRow {
  [key: string]: string;
}

export interface ParsedTransaction {
  date: Date;
  description: string;
  normalizedDescription: string;
  amount: number;
  type: "CREDIT" | "DEBIT";
  category: string;
  merchantName: string | null;
  isRecurring: boolean;
  confidence: "high" | "low";
}

export interface ParseResult {
  success: boolean;
  transactions: ParsedTransaction[];
  totalRows: number;
  parsedRows: number;
  skippedRows: number;
  categorizedCount: number;
  lowConfidenceCount: number;
  error?: string;
}

// ── Column detection ─────────────────────────────────────────────────────────

interface ColumnMap {
  date: string;
  description: string;
  debit?: string;
  credit?: string;
  amount?: string;
}

function findColumn(headers: string[], candidates: string[]): string | undefined {
  const lowerHeaders = headers.map((h) => h.toLowerCase().trim());
  for (const candidate of candidates) {
    const idx = lowerHeaders.findIndex((h) => h.includes(candidate));
    if (idx !== -1) return headers[idx];
  }
  return undefined;
}

function detectColumns(headers: string[]): ColumnMap | null {
  const date = findColumn(headers, [
    "date", "txn date", "transaction date", "value date", "posting date",
  ]);
  const description = findColumn(headers, [
    "narration", "description", "remarks", "particular", "details",
    "transaction details",
  ]);
  const debit = findColumn(headers, [
    "debit", "withdrawal", "debit amount", "withdrawal amount",
  ]);
  const credit = findColumn(headers, [
    "credit", "deposit", "credit amount", "deposit amount",
  ]);
  const amount = findColumn(headers, ["amount", "transaction amount"]);

  if (!date || !description) return null;
  if (!debit && !credit && !amount) return null;

  return { date, description, debit, credit, amount };
}

// ── Date parsing ─────────────────────────────────────────────────────────────

function parseDate(raw: string): Date | null {
  if (!raw || !raw.trim()) return null;
  const cleaned = raw.trim();

  // Try DD/MM/YYYY or DD-MM-YYYY
  const ddmmyyyy = cleaned.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (ddmmyyyy) {
    const [, d, m, y] = ddmmyyyy;
    const date = new Date(Number(y), Number(m) - 1, Number(d));
    if (!isNaN(date.getTime())) return date;
  }

  // Try YYYY-MM-DD (ISO)
  const iso = cleaned.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (iso) {
    const [, y, m, d] = iso;
    const date = new Date(Number(y), Number(m) - 1, Number(d));
    if (!isNaN(date.getTime())) return date;
  }

  // Try DD MMM YYYY (e.g., "15 Jan 2025")
  const natural = new Date(cleaned);
  if (!isNaN(natural.getTime())) return natural;

  return null;
}

// ── Amount parsing ───────────────────────────────────────────────────────────

function parseAmount(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[₹,\s]/g, "").trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : Math.abs(num);
}

// ── Normalize description ────────────────────────────────────────────────────

function normalizeDescription(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .replace(/[\/\\]+/g, " ")
    .replace(/\d{10,}/g, "") // strip long numbers (ref IDs)
    .trim()
    .substring(0, 200);
}

// ── Main parser ──────────────────────────────────────────────────────────────

export function parseCSV(csvText: string): ParseResult {
  const parsed = Papa.parse<RawRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  if (parsed.errors.length > 0 && parsed.data.length === 0) {
    return {
      success: false,
      transactions: [],
      totalRows: 0,
      parsedRows: 0,
      skippedRows: 0,
      categorizedCount: 0,
      lowConfidenceCount: 0,
      error: `CSV parse error: ${parsed.errors[0]?.message ?? "Unknown error"}`,
    };
  }

  const headers = parsed.meta.fields ?? [];
  const columns = detectColumns(headers);

  if (!columns) {
    return {
      success: false,
      transactions: [],
      totalRows: parsed.data.length,
      parsedRows: 0,
      skippedRows: parsed.data.length,
      categorizedCount: 0,
      lowConfidenceCount: 0,
      error: `Could not detect required columns. Found: ${headers.join(", ")}. Need: date + description + amount/debit/credit columns.`,
    };
  }

  const transactions: ParsedTransaction[] = [];
  let skipped = 0;
  let categorized = 0;
  let lowConf = 0;

  for (const row of parsed.data) {
    const dateStr = row[columns.date];
    const desc = row[columns.description];
    if (!dateStr || !desc) {
      skipped++;
      continue;
    }

    const date = parseDate(dateStr);
    if (!date) {
      skipped++;
      continue;
    }

    // Determine amount and type
    let amount = 0;
    let type: "CREDIT" | "DEBIT" = "DEBIT";

    if (columns.debit && columns.credit) {
      // Separate debit/credit columns
      const debitAmt = parseAmount(row[columns.debit]);
      const creditAmt = parseAmount(row[columns.credit]);
      if (creditAmt > 0) {
        amount = creditAmt;
        type = "CREDIT";
      } else if (debitAmt > 0) {
        amount = debitAmt;
        type = "DEBIT";
      } else {
        skipped++;
        continue;
      }
    } else if (columns.amount) {
      // Single amount column — negative = debit, positive = credit
      const rawAmt = parseFloat(
        (row[columns.amount] ?? "0").replace(/[₹,\s]/g, "")
      );
      if (isNaN(rawAmt) || rawAmt === 0) {
        skipped++;
        continue;
      }
      amount = Math.abs(rawAmt);
      type = rawAmt > 0 ? "CREDIT" : "DEBIT";
    } else {
      skipped++;
      continue;
    }

    const normalized = normalizeDescription(desc);
    const catResult = categorizeTransaction(desc);
    const merchant = extractMerchantName(desc);

    if (catResult.confidence === "high") categorized++;
    else lowConf++;

    transactions.push({
      date,
      description: desc.trim().substring(0, 500),
      normalizedDescription: normalized,
      amount,
      type,
      category: catResult.category,
      merchantName: merchant,
      isRecurring: false,
      confidence: catResult.confidence,
    });
  }

  return {
    success: true,
    transactions,
    totalRows: parsed.data.length,
    parsedRows: transactions.length,
    skippedRows: skipped,
    categorizedCount: categorized,
    lowConfidenceCount: lowConf,
  };
}
