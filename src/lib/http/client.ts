export interface ApiSuccessResponse<T> {
  ok: true;
  data: T;
}

export interface ApiErrorResponse {
  ok: false;
  error: string;
  fieldErrors?: Record<string, string[]>;
}

export type ApiResult<T> = ApiSuccessResponse<T> | ApiErrorResponse;

interface RawApiPayload<T> {
  ok?: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

export async function apiRequest<T>(
  input: string,
  init?: RequestInit,
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(input, init);
    const contentType = response.headers.get("content-type") ?? "";

    if (!contentType.includes("application/json")) {
      return {
        ok: false,
        error: response.ok
          ? "Format respons server tidak sesuai."
          : `Permintaan gagal (HTTP ${response.status}).`,
      };
    }

    const payload = (await response.json()) as RawApiPayload<T>;
    if (!response.ok || payload.ok !== true) {
      return {
        ok: false,
        error:
          (typeof payload.error === "string" && payload.error) ||
          `Permintaan gagal (HTTP ${response.status}).`,
        ...(payload.fieldErrors ? { fieldErrors: payload.fieldErrors } : {}),
      };
    }

    return {
      ok: true,
      data: payload.data as T,
    };
  } catch {
    return {
      ok: false,
      error: "Koneksi ke server gagal. Periksa jaringan Anda lalu coba lagi.",
    };
  }
}
