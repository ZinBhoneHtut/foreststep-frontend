export interface ErrorResponse {
  timestamp?: string;
  status: number;
  errorCode: string;
  message: string;
  path: string;
  details?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  errorCode: string;
  path: string;
  details: Record<string, string> | null;

  constructor({ status, errorCode, message, path, details }: ErrorResponse) {
    super(message || 'An unexpected error occurred');
    this.name = 'ApiError';
    this.status = status;
    this.errorCode = errorCode;
    this.path = path;
    this.details = details || null;
  }

  isUnauthorized(): boolean {
    return this.status === 401;
  }

  isForbidden(): boolean {
    return this.status === 403;
  }

  isNotFound(): boolean {
    return this.status === 404;
  }

  isConflict(): boolean {
    return this.status === 409;
  }

  isValidationError(): boolean {
    return this.status === 400 && this.errorCode === 'ERR_003';
  }

  getFieldErrors(): Record<string, string> {
    return this.details || {};
  }
}
