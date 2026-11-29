import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_ENV: z
    .enum(["development", "staging", "production"])
    .default("development"),
  DATABASE_URL: z
    .string()
    .min(1)
    .default(
      "postgresql://postgres:postgres@127.0.0.1:54329/smpn2juwangi?sslmode=disable",
    ),
  UPLOAD_DIR: z.string().min(1).default("./storage/uploads"),
  MAX_UPLOAD_IMAGE_BYTES: z.coerce.number().int().positive().default(5 * 1024 * 1024),
  MAX_UPLOAD_DOC_BYTES: z.coerce.number().int().positive().default(10 * 1024 * 1024),
  BACKUP_DIR: z.string().min(1).default("./backups"),
  SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(12),
  AUTH_SECRET: z
    .string()
    .min(16)
    .default("dev-only-change-before-production-32chars"),
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  SMTP_FROM: z.string().optional().default(""),
});

export type AppEnv = z.infer<typeof EnvSchema>;

let cachedEnv: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (cachedEnv) return cachedEnv;
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const issueKeys = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Invalid environment configuration for keys: ${issueKeys}`);
  }
  if (
    parsed.data.NODE_ENV === "production" &&
    process.env.NEXT_PHASE !== "phase-production-build" &&
    parsed.data.AUTH_SECRET.startsWith("dev-only-")
  ) {
    throw new Error(
      "AUTH_SECRET wajib diatur dengan nilai acak yang aman di lingkungan production.",
    );
  }
  cachedEnv = parsed.data;
  return cachedEnv;
}

export function isSmtpConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.SMTP_HOST && env.SMTP_FROM);
}
