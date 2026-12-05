/**
 * Idempotent CLI seed script (`npm run seed`).
 * Reads `.env.local` or `.env` if present, connects to MongoDB Atlas,
 * and populates ONLY empty collections with Varun's real static defaults.
 */
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/server/config/db';
import { isDatabaseConfigured } from '@/server/config/env';
import { seedIfEmpty } from '@/server/services/portfolio';

function loadEnvFile(filename: string): void {
  const filePath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(filePath)) return;

  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    if (!key || process.env[key] !== undefined) continue;

    let value = line.slice(eqIndex + 1).trim();
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

async function main(): Promise<void> {
  loadEnvFile('.env.local');
  loadEnvFile('.env');

  if (!isDatabaseConfigured()) {
    console.error('[seed] MONGODB_URI is missing or invalid. Add it to .env.local before running npm run seed.');
    process.exitCode = 1;
    return;
  }

  try {
    await connectToDatabase();
    const summary = await seedIfEmpty();
    console.log(
      `[seed] Complete — inserted settings=${summary.settings}, projects=${summary.projects}, skills=${summary.skills}, processSteps=${summary.processSteps} (existing collections left untouched).`,
    );
  } catch (err) {
    console.error('[seed] Failed:', err instanceof Error ? err.message : 'Unknown database error');
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

void main();
