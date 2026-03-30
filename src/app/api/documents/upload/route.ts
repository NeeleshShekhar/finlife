import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSession, updateSession } from "@/lib/auth";
import { parseCSV } from "@/lib/parsers/csv-parser";
import { runAnalysisPipeline } from "@/lib/engines/analysis-pipeline";
import { successResponse, errorResponse } from "@/lib/api";
import type { TransactionCategory } from "@/generated/prisma/client";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) return errorResponse("No file provided", 400);
    if (file.size > MAX_FILE_SIZE) return errorResponse("File too large (max 5 MB)", 400);

    const isCSV =
      file.type === "text/csv" ||
      file.name.endsWith(".csv") ||
      file.type === "application/vnd.ms-excel";
    const isPDF = file.type === "application/pdf" || file.name.endsWith(".pdf");

    if (!isCSV && !isPDF) {
      return errorResponse("Only CSV and PDF files are supported", 400);
    }

    // Create document record
    const doc = await db.document.create({
      data: {
        userId: session.userId,
        filename: `${Date.now()}_${file.name}`,
        originalName: file.name,
        mimeType: file.type || (isCSV ? "text/csv" : "application/pdf"),
        fileSize: file.size,
        type: "BANK_STATEMENT",
        status: isPDF ? "UPLOADED" : "PROCESSING",
      },
    });

    // PDF: accept but don't parse (placeholder)
    if (isPDF) {
      return successResponse({
        documentId: doc.id,
        status: "UPLOADED",
        message: "PDF uploaded. Deep PDF analysis coming soon — upload a CSV for immediate analysis.",
      });
    }

    // CSV: parse immediately
    const csvText = await file.text();
    const result = parseCSV(csvText);

    if (!result.success) {
      await db.document.update({
        where: { id: doc.id },
        data: { status: "FAILED", errorMessage: result.error },
      });
      return errorResponse(result.error ?? "Failed to parse CSV", 422);
    }

    if (result.transactions.length === 0) {
      await db.document.update({
        where: { id: doc.id },
        data: {
          status: "FAILED",
          errorMessage: "No valid transactions found in CSV",
        },
      });
      return errorResponse("No valid transactions found in the uploaded CSV", 422);
    }

    // Persist transactions
    await db.transaction.createMany({
      data: result.transactions.map((t) => ({
        userId: session.userId,
        documentId: doc.id,
        date: t.date,
        description: t.description,
        normalizedDescription: t.normalizedDescription,
        amount: t.amount,
        type: t.type,
        category: t.category as TransactionCategory,
        merchantName: t.merchantName,
        isRecurring: t.isRecurring,
      })),
    });

    // Update document status
    await db.document.update({
      where: { id: doc.id },
      data: {
        status: "PARSED",
        parsedRowCount: result.parsedRows,
      },
    });

    // Run full analysis pipeline
    await runAnalysisPipeline(session.userId);

    return successResponse({
      documentId: doc.id,
      status: "PARSED",
      totalRows: result.totalRows,
      parsedRows: result.parsedRows,
      skippedRows: result.skippedRows,
      categorizedCount: result.categorizedCount,
      lowConfidenceCount: result.lowConfidenceCount,
    });
  } catch (error) {
    console.error("Document upload error:", error);
    return errorResponse("Something went wrong during upload", 500);
  }
}
