import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDatabase() {
  const host = process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.DB_PORT || '3306', 10);
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const databaseName = process.env.DB_NAME || 'pharmdb';

  console.log(`\n⏳ Connecting to MySQL on ${host}:${port} as user '${user}'...`);

  let connection;
  try {
    connection = await mysql.createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true
    });
    console.log('✅ Connected to MySQL server.');

    // 1. Read and run schema.sql
    const schemaPath = path.join(__dirname, '..', 'db', 'schema.sql');
    console.log(`⏳ Executing schema definitions from ${schemaPath}...`);
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await connection.query(schemaSql);
    console.log(`✅ Schema created successfully! All 15 tables are ready in database '${databaseName}'.`);

    // 2. Check if medicine table has data
    const [rows] = await connection.query(`SELECT COUNT(*) as count FROM ${databaseName}.medicine`);
    if (rows[0].count === 0) {
      console.log('⏳ Seeding initial pharmacy data (medicines, batches, suppliers, doctors, inventory)...');
      const seedPath = path.join(__dirname, '..', 'db', 'seed.sql');
      const seedSql = fs.readFileSync(seedPath, 'utf8');
      await connection.query(seedSql);
      console.log('✅ Seed data inserted successfully!');
    } else {
      console.log(`ℹ️ Database '${databaseName}' already contains data (${rows[0].count} medicines). Skipping seed data.`);
    }

    console.log('\n🎉 PharmDB Database Initialization Complete!\n');
  } catch (err) {
    console.error('\n❌ Database initialization error:', err.message);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('👉 Tip: Check your MySQL username and password in server/.env');
    } else if (err.code === 'ECONNREFUSED') {
      console.error(`👉 Tip: Is the MySQL service running on ${host}:${port}?`);
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
