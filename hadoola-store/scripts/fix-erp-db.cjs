const mysql = require('mysql2/promise');

async function fix() {
  const connection = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'kontainar_system'
  });

  try {
    // Check if column exists first
    const [rows] = await connection.execute("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'kontainar_system' AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'customer'");
    
    if (rows.length === 0) {
      console.log('Adding customer column...');
      await connection.execute("ALTER TABLE orders ADD COLUMN customer JSON NULL AFTER customer_id");
      console.log('✅ Column added.');
    } else {
      console.log('⚠️ Column already exists.');
    }
  } catch (err) {
    console.error('Fix failed:', err.message);
  } finally {
    await connection.end();
  }
}

fix();
