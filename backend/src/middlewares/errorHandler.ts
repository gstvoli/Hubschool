import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppConfig } from '../config/env.js';
import { AppError } from '../errors/AppError.js';
import { logger } from '../utils/logger.js';

export function createErrorHandler(config: AppConfig) {
  return (err: unknown, req: Request, res: Response, _next: NextFunction): void => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({
        error: {
          code: err.code,
          message: err.message,
          ...(err.details && err.details.length > 0 ? { details: err.details } : {}),
        },
      });
      return;
    }

    if (err instanceof ZodError) {
      const details = err.issues.map((issue) => ({
        field: issue.path.join('.') || undefined,
        message: issue.message,
      }));
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Dados inválidos na requisição.',
          details,
        },
      });
      return;
    }

    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'JSON malformado no corpo da requisição.',
        },
      });
      return;
    }

    logger.error('http.unhandled_error', {
      method: req.method,
      path: req.path,
      error: err instanceof Error ? err.message : String(err),
    });

    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message:
          config.nodeEnv === 'production'
            ? 'Erro interno inesperado.'
            : err instanceof Error
              ? err.message
              : 'Erro interno inesperado.',
      },
    });
  };
}
