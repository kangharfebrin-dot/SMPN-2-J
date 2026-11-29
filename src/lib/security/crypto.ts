import {
  createHash,
  createHmac,
  randomBytes,
  scrypt as nodeScrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { getEnv } from "@/lib/env";

const scryptAsync = promisify(nodeScrypt);

const COMMON_WEAK_PASSWORDS = new Set([
  "password",
  "password123",
  "admin123",
  "admin12345",
  "12345678",
  "1234567890",
  "qwerty123",
  "smpn2juwangi",
  "juwangi123",
  "sekolah123",
]);

export function validatePasswordStrength(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (password.length < 12) {
    errors.push("Kata sandi minimal 12 karakter.");
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Kata sandi harus mengandung minimal 1 huruf besar.");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Kata sandi harus mengandung minimal 1 huruf kecil.");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Kata sandi harus mengandung minimal 1 angka.");
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push("Kata sandi harus mengandung minimal 1 simbol.");
  }
  if (COMMON_WEAK_PASSWORDS.has(password.toLowerCase())) {
    errors.push("Kata sandi terlalu umum dan tidak diizinkan.");
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Hashes password with Node's native scrypt + random 16-byte salt.
 * Format: scrypt$<saltHex>$<derivedHex>
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const salt = parts[1];
  const hashHex = parts[2];
  if (!salt || !hashHex) return false;

  const expected = Buffer.from(hashHex, "hex");
  const derived = (await scryptAsync(password, salt, expected.length)) as Buffer;
  if (expected.length !== derived.length) return false;
  return timingSafeEqual(expected, derived);
}

export function generateOpaqueToken(byteLength = 32): string {
  return randomBytes(byteLength).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function hashIpAddress(ip: string | null | undefined): string | null {
  if (!ip) return null;
  const secret = getEnv().AUTH_SECRET;
  return createHmac("sha256", secret).update(ip).digest("hex").slice(0, 32);
}

export function generateTrackingCode(prefix = "ASP"): string {
  const suffix = randomBytes(4).toString("hex").toUpperCase();
  const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `${prefix}-${dateTag}-${suffix}`;
}
