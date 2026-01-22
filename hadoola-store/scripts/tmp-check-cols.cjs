const mysql = require('mysql2/promise');

async function check() {
  const connection = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'kontainar_system'
  });

  try {
    const [rows] = await connection.execute("DESCRIBE orders");
    console.log(JSON.stringify(rows, null, 2));
  } catch (err) {
    console.error(err.message);
  } finally {
    await connection.end();
  }
}

check();
