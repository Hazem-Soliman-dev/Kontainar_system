import mysql from 'mysql2/promise';

async function seedData() {
  const connection = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'kontainar_system'
  });

  try {
    const [stores] = await connection.query('SELECT id FROM sub_stores WHERE code = "hadoola"');
    if (stores.length === 0) {
       console.log('Store "hadoola" not found. Run create-erp-tenant.js first.');
       process.exit(1);
    }
    const storeId = stores[0].id;

    // Get some products
    const [products] = await connection.query('SELECT id, branch_price FROM products LIMIT 10');
    
    if (products.length === 0) {
      console.log('No products found in ERP. Please add some products in ERP Admin or DB.');
      process.exit(1);
    }

    console.log(`Found ${products.length} products. Publishing to store ${storeId}...`);

    for (const p of products) {
       try {
         await connection.query(
           'INSERT INTO published_products (product_id, sub_store_id, main_store_price, status, published_at, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW(), NOW())',
           [p.id, storeId, p.branch_price || 100, 'published']
         );
         console.log(`Published product ID: ${p.id}`);
       } catch (err) {
         if (err.code === 'ER_DUP_ENTRY') {
           console.log(`Product ${p.id} already published.`);
         } else {
           throw err;
         }
       }
    }

    console.log('Seeding complete!');
    await connection.end();
  } catch (error) {
    console.error('Error:', error.message);
  }
}

seedData();
