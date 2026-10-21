import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pharmdb',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  dateStrings: true
});

/**
 * Execute a SQL query with parameters
 */
export async function query(sql, params = []) {
  try {
    const [rows, fields] = await pool.execute(sql, params);
    return rows;
  } catch (error) {
    console.error('SQL Execution Error:', error.message, '\nQuery:', sql);
    throw error;
  }
}

/**
 * Get a connection from the pool for transactions
 */
export async function getConnection() {
  return await pool.getConnection();
}

/**
 * Test connectivity on server boot
 */
export async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log(`✅ Successfully connected to MySQL database: "${process.env.DB_NAME || 'pharmdb'}" on ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '3306'}`);
    conn.release();
    return true;
  } catch (err) {
    console.error('❌ Failed to connect to MySQL database:', err.message);
    console.error('👉 Please check your credentials in server/.env (DB_USER, DB_PASSWORD, DB_NAME)');
    return false;
  }
}

export default pool;
