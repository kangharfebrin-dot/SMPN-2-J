export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly fieldErrors?: Record<string, string[]>;

  constructor(
    message: string,
    statusCode = 400,
    code = "APP_ERROR",
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Validasi data gagal.", fieldErrors?: Record<string, string[]>) {
    super(message, 400, "VALIDATION_ERROR", fieldErrors);
  }
}

export class AuthenticationError extends AppError {
  constructor(message = "Belum terautentikasi.") {
    super(message, 401, "AUTHENTICATION_ERROR");
  }
}

export class AuthorizationError extends AppError {
  constructor(message = "Anda tidak memiliki izin untuk melakukan aksi ini.") {
    super(message, 403, "AUTHORIZATION_ERROR");
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Data tidak ditemukan.") {
    super(message, 404, "NOT_FOUND");
  }
}

export class ConflictError extends AppError {
  constructor(message = "Data sudah ada atau terjadi konflik.") {
    super(message, 409, "CONFLICT_ERROR");
  }
}

export class UnprocessableError extends AppError {
  constructor(message = "Permintaan tidak dapat diproses.") {
    super(message, 422, "UNPROCESSABLE_ENTITY");
  }
}

export class LockedAccountError extends AppError {
  constructor(
    message = "Akun dikunci sementara karena percobaan login berulang. Coba lagi setelah masa tunggu berakhir.",
  ) {
    super(message, 423, "ACCOUNT_LOCKED");
  }
}

export class RateLimitError extends AppError {
  constructor(message = "Terlalu banyak permintaan. Silakan tunggu beberapa saat.") {
    super(message, 429, "RATE_LIMIT_EXCEEDED");
  }
}
