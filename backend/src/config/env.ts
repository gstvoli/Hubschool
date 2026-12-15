import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'node:path';

export interface AppConfig {
  nodeEnv: 'development' | 'test' | 'production';
  host: string;
  port: number;
  corsOrigins: string[];
  dbPath: string;
  contentDir: string;
}

const envRawSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  DB_PATH: z.string().default('./data/hubschool.db'),
  CONTENT_DIR: z.string().default('../content'),
});

function parseCsvList(value: string): string[] {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function loadConfig(overrideEnv?: Record<string, string | undefined>): AppConfig {
  if (!overrideEnv) {
    dotenv.config({ path: path.resolve(process.cwd(), '.env') });
  }
  const source = overrideEnv ?? process.env;
  const parsed = envRawSchema.parse(source);

  return {
    nodeEnv: parsed.NODE_ENV,
    host: parsed.HOST,
    port: parsed.PORT,
    corsOrigins: parseCsvList(parsed.CORS_ORIGIN),
    dbPath: parsed.DB_PATH,
    contentDir: parsed.CONTENT_DIR,
  };
}
