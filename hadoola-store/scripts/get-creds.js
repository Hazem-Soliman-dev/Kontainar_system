import mysql from 'mysql2/promise';

async function getCreds() {
  const connection = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'kontainar_system'
  });

  const [rows] = await connection.query('SELECT code, api_token, webhook_secret FROM sub_stores WHERE code = "hadoola"');
  if (rows.length > 0) {
    console.log('---START_CREDS---');
    console.log('CODE:' + rows[0].code);
    console.log('TOKEN:' + rows[0].api_token);
    console.log('SECRET:' + rows[0].webhook_secret);
    console.log('---END_CREDS---');
  } else {
    console.log('No tenant found');
  }
  await connection.end();
}

getCreds();
