const mysql = require('mysql2/promise');

async function debug() {
  const conn = await mysql.createConnection({host: '127.0.0.1', user: 'root', password: '', database: 'hadoola_store'});
  
  try {
    const [products] = await conn.execute('SELECT id, sku, title_en FROM products LIMIT 1');
    const product = products[0];
    console.log('Product:', product);
    
    if (product) {
       const [mappings] = await conn.execute('SELECT * FROM product_mapping WHERE local_sku = ?', [product.sku]);
       console.log('Mapping:', mappings[0] || 'No mapping found for ' + product.sku);
    }
  } catch (e) {
    console.error(e);
  } finally {
    conn.end();
  }
}
debug();
