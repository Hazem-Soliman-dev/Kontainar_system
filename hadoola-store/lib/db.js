import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hadoola_store_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Date handling
  dateStrings: true,
  namedPlaceholders: true
};

// Create a connection pool
const pool = mysql.createPool(dbConfig);

// Helper to execute queries
export async function query(sql, params) {
  try {
    const [results] = await pool.execute(sql, params);
    return results;
  } catch (error) {
    console.error('Database Error:', error);
    throw error;
  }
}

// Helper to get a connection from the pool (for transactions)
export async function getConnection() {
  return await pool.getConnection();
}

/**
 * Get current timestamp in YYYY-MM-DD HH:MM:SS format for MySQL
 */
export function getCurrentTimestamp() {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

/**
 * @deprecated Use query() or pool instead. 
 * This is a shim for backward compatibility during migration from SQLite to MySQL.
 */
export function getDb() {
  console.warn('getDb() is deprecated. Use async query() instead.');
  return {
    prepare: (sql) => ({
      all: (...params) => { throw new Error(`getDb().prepare().all() is sync and not supported for MySQL. Update ${sql} to use await query().`); },
      get: (...params) => { throw new Error(`getDb().prepare().get() is sync and not supported for MySQL. Update ${sql} to use await query().`); },
      run: (...params) => { throw new Error(`getDb().prepare().run() is sync and not supported for MySQL. Update ${sql} to use await query().`); }
    })
  };
}

export default pool;
