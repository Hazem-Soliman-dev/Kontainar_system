import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Load env
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hadoola_store_db',
  multipleStatements: true // Enable multiple statements for schema execution
};

async function initDb() {
  console.log('Using config:', { ...dbConfig, password: '***' });

  // Create connection without selecting DB first (to create it if missing)
  const connection = await mysql.createConnection({
    host: dbConfig.host,
    user: dbConfig.user,
    password: dbConfig.password,
  });

  try {
    console.log(`Creating database ${dbConfig.database} if not exists...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\`;`);
    await connection.query(`USE \`${dbConfig.database}\`;`);

    // Read schema file
    const schemaPath = path.resolve(process.cwd(), 'data', 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found at ${schemaPath}`);
    }

    console.log('Reading schema.sql...');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    console.log('Executing schema...');
    // Split by semicolon might be needed if multipleStatements is not enough for some drivers, 
    // but mysql2 supports it with the flag.
    // However, basic split is safer for large dumps or to track progress.
    // Let's try executing full file first.
    
    // We need to enable multipleStatements in the connection used for schema
    const dbConnection = await mysql.createConnection({
       ...dbConfig,
       multipleStatements: true
    });
    
    await dbConnection.query(schema);
    
    console.log('Database initialized successfully!');
    await dbConnection.end();

  } catch (error) {
    console.error('Initialization failed:', error);
  } finally {
    await connection.end();
  }
}

initDb();
