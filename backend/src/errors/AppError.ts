export type ErrorCode = 'VALIDATION_ERROR' | 'NOT_FOUND' | 'CONFLICT' | 'INTERNAL_ERROR';

export interface ErrorDetail {
  field?: string;
  message: string;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly details?: ErrorDetail[];

  constructor(statusCode: number, code: ErrorCode, message: string, details?: ErrorDetail[]) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const Errors = {
  validation: (message: string, details?: ErrorDetail[]) =>
    new AppError(400, 'VALIDATION_ERROR', message, details),
  notFound: (resource = 'Recurso') =>
    new AppError(404, 'NOT_FOUND', `${resource} não encontrado.`),
  conflict: (message: string, details?: ErrorDetail[]) =>
    new AppError(409, 'CONFLICT', message, details),
};
