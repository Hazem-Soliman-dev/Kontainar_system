import mysql from 'mysql2/promise';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

async function createTenant() {
  const erpDbConfig = {
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'kontainar_system'
  };

  const envPath = path.resolve(process.cwd(), '.env.local');

  console.log('Connecting to ERP Database...');
  
  try {
    const connection = await mysql.createConnection(erpDbConfig);
    console.log('Connected!');

    const tenantCode = 'hadoola';
    const apiToken = crypto.randomBytes(32).toString('hex');
    const webhookSecret = crypto.randomBytes(16).toString('hex');

    console.log('Ensuring sub_stores table has required columns...');
    const columnsToAdd = [
      { name: 'domain', type: 'VARCHAR(255)' },
      { name: 'db_name', type: 'VARCHAR(255)' },
      { name: 'db_host', type: 'VARCHAR(255)' },
      { name: 'db_username', type: 'VARCHAR(255)' },
      { name: 'db_password', type: 'TEXT' },
      { name: 'api_token', type: 'VARCHAR(255) UNIQUE' },
      { name: 'webhook_secret', type: 'VARCHAR(255)' },
      { name: 'webhook_url', type: 'VARCHAR(255)' }
    ];

    for (const col of columnsToAdd) {
      try {
        await connection.query(`ALTER TABLE sub_stores ADD COLUMN ${col.name} ${col.type}`);
      } catch (err) { }
    }

    const [existing] = await connection.query('SELECT id FROM sub_stores WHERE code = ?', [tenantCode]);
    
    if (existing.length > 0) {
      await connection.query(
        'UPDATE sub_stores SET api_token = ?, webhook_secret = ?, status = "active" WHERE code = ?',
        [apiToken, webhookSecret, tenantCode]
      );
      console.log('Tenant updated in DB.');
    } else {
      await connection.query(
        'INSERT INTO sub_stores (name, code, status, domain, api_token, webhook_secret) VALUES (?, ?, ?, ?, ?, ?)',
        ['Hadoola Store', tenantCode, 'active', 'hadoola.example.com', apiToken, webhookSecret]
      );
      console.log('Tenant created in DB.');
    }

    // Update .env.local
    console.log(`Updating ${envPath}...`);
    let envContent = '';
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
    }

    // Replace or Append
    const config = {
      ERP_TENANT_ID: tenantCode,
      ERP_API_TOKEN: apiToken,
      WEBHOOK_SECRET: webhookSecret
    };

    for (const [key, value] of Object.entries(config)) {
      const regex = new RegExp(`^${key}=.*`, 'm');
      if (regex.test(envContent)) {
        envContent = envContent.replace(regex, `${key}=${value}`);
      } else {
        envContent += `\n${key}=${value}`;
      }
    }

    fs.writeFileSync(envPath, envContent.trim() + '\n');
    console.log('Environment variables updated successfully!');

    await connection.end();
  } catch (error) {
    console.error('Error:', error.message);
  }
}

createTenant();
