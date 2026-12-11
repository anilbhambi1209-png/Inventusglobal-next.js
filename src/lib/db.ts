import { Pool, type QueryResult } from 'pg';

declare global {
  // eslint-disable-next-line no-var
  var _pgPool: Pool | undefined;
}

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

function createPgPool(): Pool {
  return new Pool({
    connectionString,
    ssl: connectionString?.includes('localhost') ? false : { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });
}

const pgPool: Pool =
  process.env.NODE_ENV === 'production'
    ? createPgPool()
    : (global._pgPool ??= createPgPool());

function toPostgresSql(sql: string): string {
  let converted = sql.replace(/`/g, '');

  // Convert MySQL DDL types/clauses to PostgreSQL when running CREATE TABLE
  if (/CREATE\s+TABLE/i.test(converted)) {
    converted = converted
      .replace(/INT\s+AUTO_INCREMENT\s+PRIMARY\s+KEY/gi, 'SERIAL PRIMARY KEY')
      .replace(/\bDATETIME\b/gi, 'TIMESTAMPTZ')
      .replace(/\bLONGTEXT\b|\bMEDIUMTEXT\b/gi, 'TEXT')
      .replace(/\bLONGBLOB\b|\bMEDIUMBLOB\b|\bBLOB\b/gi, 'BYTEA')
      .replace(/\bTINYINT\(1\)/gi, 'SMALLINT')
      .replace(/,\s*(?:INDEX|KEY)\s+\w+\s*\([^)]+\)/gi, '')
      .replace(/\)\s*ENGINE=InnoDB[^;]*/gi, ')');
  }

  // Convert ? placeholders to $1, $2, ...
  let idx = 0;
  converted = converted.replace(/\?/g, () => `$${++idx}`);

  // Append RETURNING id for INSERTs if not already present
  if (/^\s*INSERT\s+INTO\b/i.test(converted) && !/\bRETURNING\b/i.test(converted)) {
    converted = converted.replace(/;\s*$/, '') + ' RETURNING id';
  }

  return converted;
}

async function runQuery<T = any>(sql: string, params: any[] = []): Promise<[T, QueryResult]> {
  const pgSql = toPostgresSql(sql);
  const res = await pgPool.query(pgSql, params);

  if (/^\s*(SELECT|WITH|SHOW)\b/i.test(pgSql)) {
    return [res.rows as unknown as T, res];
  }

  const meta = {
    insertId: res.rows?.[0]?.id ?? 0,
    affectedRows: res.rowCount ?? 0,
  };
  return [meta as unknown as T, res];
}

const pool = {
  query: runQuery,
  execute: runQuery,
  end: () => pgPool.end(),
};

export async function query<T = any>(sql: string, params: any[] = []): Promise<T> {
  const [results] = await runQuery<T>(sql, params);
  return results;
}

export default pool;
