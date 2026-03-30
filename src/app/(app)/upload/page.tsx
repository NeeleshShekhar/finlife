"use client";

import { useState, useCallback } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface UploadResult {
  documentId?: string;
  status?: string;
  message?: string;
  totalRows?: number;
  parsedRows?: number;
  skippedRows?: number;
  categorizedCount?: number;
  lowConfidenceCount?: number;
}

interface DocumentRecord {
  id: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  type: string;
  status: string;
  parsedRowCount: number | null;
  errorMessage: string | null;
  createdAt: string;
}

export default function UploadPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [docsLoaded, setDocsLoaded] = useState(false);

  const loadDocuments = useCallback(async () => {
    try {
      const res = await fetch("/api/documents");
      if (res.ok) {
        const json = await res.json();
        setDocuments(json.data ?? []);
      }
    } catch {
      // ignore
    }
    setDocsLoaded(true);
  }, []);

  // Load documents on first render
  if (!docsLoaded) loadDocuments();

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    setResult(null);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Upload failed");
        return;
      }

      setResult(json.data);
      // Reload documents list
      loadDocuments();
    } catch {
      setError("Network error — please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) uploadFile(file);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Upload Statement</h2>
        <p className="text-muted-foreground mt-1">
          Upload your bank statement (CSV) to get personalized financial insights.
        </p>
      </div>

      {/* Drop Zone */}
      <Card>
        <CardContent className="pt-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25 hover:border-primary/50"
            }`}
          >
            {isUploading ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">
                  Parsing and analyzing your transactions...
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <Upload className="h-10 w-10 text-muted-foreground" />
                <div>
                  <p className="font-medium">
                    Drop your bank statement here, or{" "}
                    <label className="text-primary cursor-pointer hover:underline">
                      browse
                      <input
                        type="file"
                        accept=".csv,.pdf"
                        className="hidden"
                        onChange={handleFileSelect}
                      />
                    </label>
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    CSV files up to 5 MB. Supports HDFC, SBI, ICICI, and generic formats.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Download sample */}
          <div className="mt-4 text-center">
            <a
              href="/sample-transactions.csv"
              download
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              <Download className="h-3.5 w-3.5" />
              Download sample CSV to try it out
            </a>
          </div>
        </CardContent>
      </Card>

      {/* Result */}
      {result && (
        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5" />
              <div>
                <p className="font-medium text-emerald-900">
                  {result.status === "UPLOADED"
                    ? "PDF uploaded successfully"
                    : "Statement analyzed successfully!"}
                </p>
                {result.parsedRows !== undefined && (
                  <p className="text-sm text-emerald-700 mt-1">
                    {result.parsedRows} transactions parsed
                    {result.skippedRows ? `, ${result.skippedRows} skipped` : ""}.{" "}
                    {result.categorizedCount} auto-categorized.
                    {result.lowConfidenceCount
                      ? ` ${result.lowConfidenceCount} need review.`
                      : ""}
                  </p>
                )}
                {result.message && (
                  <p className="text-sm text-emerald-700 mt-1">{result.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <p className="font-medium text-red-900">Upload failed</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Trust messaging */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your data is safe</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                title: "Local processing",
                desc: "All parsing happens on our servers. We never share your raw data.",
              },
              {
                title: "No bank login required",
                desc: "Just upload a downloaded statement. We never ask for your banking credentials.",
              },
              {
                title: "Smart categorization",
                desc: "Transactions are auto-categorized using rule-based patterns. No AI reads your data.",
              },
            ].map((item) => (
              <div key={item.title}>
                <p className="font-medium text-sm">{item.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Previous uploads */}
      {documents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upload History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{doc.originalName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(doc.createdAt).toLocaleDateString()} &middot;{" "}
                        {(doc.fileSize / 1024).toFixed(0)} KB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {doc.parsedRowCount && (
                      <span className="text-xs text-muted-foreground">
                        {doc.parsedRowCount} rows
                      </span>
                    )}
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        doc.status === "PARSED"
                          ? "bg-emerald-100 text-emerald-700"
                          : doc.status === "FAILED"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {doc.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
