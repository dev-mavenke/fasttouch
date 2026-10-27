import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { neon } from '@neondatabase/serverless';

const file = process.argv[2];
if (!file) throw new Error('Pass a migration filename from db/migrations.');

const sql = neon(process.env.DATABASE_URL_UNPOOLED);
const migration = await readFile(resolve('db/migrations', file), 'utf8');
const statements = migration.split(';').map((statement) => statement.trim()).filter(Boolean);

for (const statement of statements) await sql.query(statement);
console.log(`Applied ${file} (${statements.length} statements).`);
