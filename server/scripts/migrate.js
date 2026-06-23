import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sql = fs.readFileSync(path.join(__dirname, '../migrations/001_invoices.sql'), 'utf8');

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

pool.query(sql)
  .then(() => { console.log('Migrations applied'); return pool.end(); })
  .catch((err) => { console.error(err); process.exit(1); });
