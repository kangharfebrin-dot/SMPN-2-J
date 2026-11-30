import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "@/lib/http/errors";

export function okResponse<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ ok: true, data }, { status });
}

export function errorResponse(
  message: string,
  status = 400,
  details?: Record<string, string[]>,
): NextResponse {
  return NextResponse.json(
    {
      ok: false,
      error: message,
      ...(details ? { fieldErrors: details } : {}),
    },
    { status },
  );
}

export function handleApiError(err: unknown, context: string): NextResponse {
  if (err instanceof AppError) {
    return errorResponse(err.message, err.statusCode, err.fieldErrors);
  }

  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join(".") || "_root";
      fieldErrors[key] = fieldErrors[key] ?? [];
      fieldErrors[key].push(issue.message);
    }
    return errorResponse("Validasi data gagal. Periksa kembali isian Anda.", 400, fieldErrors);
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    typeof (err as { code?: unknown }).code === "string"
  ) {
    const prismaCode = (err as { code: string }).code;
    if (prismaCode === "P2002") {
      return errorResponse("Data dengan nilai unik yang sama sudah terdaftar.", 409);
    }
    if (prismaCode === "P2025") {
      return errorResponse("Data yang diminta tidak ditemukan.", 404);
    }
  }

  // Log concise technical context without leaking stack traces to client responses
  console.error(`[API_ERROR:${context}]`, err instanceof Error ? err.message : "Unknown error");
  return errorResponse("Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.", 500);
}
