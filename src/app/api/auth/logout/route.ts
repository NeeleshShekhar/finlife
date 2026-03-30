import { deleteSession } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST() {
  try {
    await deleteSession();
    return successResponse(null);
  } catch (error) {
    console.error("Logout error:", error);
    return errorResponse("Something went wrong", 500);
  }
}
