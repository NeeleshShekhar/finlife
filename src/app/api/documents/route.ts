import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const documents = await db.document.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        originalName: true,
        mimeType: true,
        fileSize: true,
        type: true,
        status: true,
        parsedRowCount: true,
        errorMessage: true,
        createdAt: true,
      },
    });

    return successResponse(documents);
  } catch (error) {
    console.error("Documents list error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
