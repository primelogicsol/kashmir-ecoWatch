#!/usr/bin/env node
/**
 * KEW-RCB-01 | Explicit Version-Controlled PostgreSQL Migration Runner
 *
 * Usage:
 *   node scripts/db/apply-kew-rcb-01-migration.js --status
 *   node scripts/db/apply-kew-rcb-01-migration.js --up
 *   node scripts/db/apply-kew-rcb-01-migration.js --rollback
 *
 * Never invoked at runtime by Next.js request handlers.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');

const BASELINE_MIGRATION_NAME = '20261227043000_kew_rcb_00_baseline_research_tables';
const MIGRATION_NAME = '20261227043500_kew_rcb_01_extend_research_submissions';
const MIGRATIONS_ROOT = path.resolve(__dirname, '../../prisma/migrations');
const BASELINE_SQL_PATH = path.join(MIGRATIONS_ROOT, BASELINE_MIGRATION_NAME, 'migration.sql');
const UP_SQL_PATH = path.join(MIGRATIONS_ROOT, MIGRATION_NAME, 'migration.sql');
const ROLLBACK_SQL_PATH = path.join(MIGRATIONS_ROOT, MIGRATION_NAME, 'rollback.sql');

function loadEnv() {
  const envPath = path.resolve(__dirname, '../../.env');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
      }
    }
  }
}

async function recordMigration(pool, name, sql) {
  const checksum = crypto.createHash('sha256').update(sql, 'utf8').digest('hex');
  const existing = await pool.query(
    `SELECT id FROM public._prisma_migrations WHERE migration_name = $1 AND rolled_back_at IS NULL`,
    [name]
  );
  if (existing.rowCount === 0) {
    await pool.query(
      `INSERT INTO public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count)
       VALUES ($1, $2, NOW(), $3, NULL, NULL, NOW(), 1)`,
      [crypto.randomUUID(), checksum, name]
    );
  }
  return checksum;
}

async function main() {
  loadEnv();
  const mode = process.argv[2] || '--status';
  if (!['--status', '--up', '--rollback'].includes(mode)) {
    console.error('Usage: node scripts/db/apply-kew-rcb-01-migration.js [--status|--up|--rollback]');
    process.exit(1);
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });

  try {
    if (mode === '--status') {
      const colCheck = await pool.query(
        `SELECT column_name FROM information_schema.columns
         WHERE table_schema = 'public' AND table_name = 'research_submissions'
           AND column_name IN ('program_track', 'workflow_status', 'dedup_fingerprint', 'tracking_pin_hash', 'is_seed_demo')
         ORDER BY column_name`
      );
      const migRow = await pool.query(
        `SELECT id, migration_name, finished_at, rolled_back_at
         FROM public._prisma_migrations
         WHERE migration_name IN ($1, $2)
         ORDER BY started_at ASC`,
        [BASELINE_MIGRATION_NAME, MIGRATION_NAME]
      );
      console.log(
        JSON.stringify(
          {
            migrationName: MIGRATION_NAME,
            appliedColumnsCount: colCheck.rowCount,
            appliedColumns: colCheck.rows.map((r) => r.column_name),
            prismaMigrationsLedger: migRow.rows,
          },
          null,
          2
        )
      );
      return;
    }

    if (mode === '--up') {
      const baselineSql = fs.readFileSync(BASELINE_SQL_PATH, 'utf8');
      await pool.query(baselineSql);
      await recordMigration(pool, BASELINE_MIGRATION_NAME, baselineSql);

      const upSql = fs.readFileSync(UP_SQL_PATH, 'utf8');
      await pool.query(upSql);
      const checksum = await recordMigration(pool, MIGRATION_NAME, upSql);

      console.log(
        JSON.stringify(
          { status: 'APPLIED', baseline: BASELINE_MIGRATION_NAME, migrationName: MIGRATION_NAME, checksum },
          null,
          2
        )
      );
      return;
    }

    if (mode === '--rollback') {
      const sql = fs.readFileSync(ROLLBACK_SQL_PATH, 'utf8');
      await pool.query(sql);
      await pool.query(
        `UPDATE public._prisma_migrations SET rolled_back_at = NOW()
         WHERE migration_name = $1 AND rolled_back_at IS NULL`,
        [MIGRATION_NAME]
      );
      console.log(JSON.stringify({ status: 'ROLLED_BACK', migrationName: MIGRATION_NAME }, null, 2));
    }
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('MIGRATION_ERROR:', err.message);
  process.exit(1);
});
