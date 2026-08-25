import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function required(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${key}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

function toNumber(key: string, fallback: number): number {
  const raw = process.env[key];
  const parsed = Number(raw);
  return raw !== undefined && !Number.isNaN(parsed) ? parsed : fallback;
}

function toBoolean(key: string, fallback: boolean): boolean {
  const raw = process.env[key];
  return raw === undefined ? fallback : raw.toLowerCase() === 'true';
}

export const ENV = {
  baseURL: required('BASE_URL', 'https://crm.anhtester.com'),
  adminUsername: required('ADMIN_USERNAME', 'admin@example.com'),
  adminPassword: required('ADMIN_PASSWORD', '123456'),
  headless: toBoolean('HEADLESS', true),
  slowMo: toNumber('SLOW_MO', 0),
  defaultTimeout: toNumber('DEFAULT_TIMEOUT', 30_000),
  retries: toNumber('RETRIES', process.env.CI ? 2 : 1),
  workers: toNumber('WORKERS', 2),
  isCI: !!process.env.CI,
} as const;
