import { NextResponse } from "next/server";
import { checkHealth } from "@/server/services/public-content.service";

export async function GET() {
  try {
    const result = await checkHealth();
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Layanan basis data belum siap." },
      { status: 503 },
    );
  }
}
