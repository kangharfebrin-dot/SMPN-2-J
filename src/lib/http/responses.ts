import { NextResponse } from "next/server";
import { ZodError } from "zod";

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
  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join(".") || "_root";
      fieldErrors[key] = fieldErrors[key] ?? [];
      fieldErrors[key].push(issue.message);
    }
    return errorResponse("Validasi data gagal. Periksa kembali isian Anda.", 400, fieldErrors);
  }

  // Log concise technical context without leaking stack traces to client responses
  console.error(`[API_ERROR:${context}]`, err instanceof Error ? err.message : "Unknown error");
  return errorResponse("Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.", 500);
}
