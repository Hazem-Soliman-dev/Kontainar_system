const axios = require('axios');
const mysql = require('mysql2/promise');

const API_URL = 'http://localhost:3000/api';
const DB_CONFIG = {
  host: '127.0.0.1',
  user: 'root',
  password: '',
  database: 'hadoola_store'
};

async function runE2E() {
  console.log('🚀 Starting End-to-End Verification...');
  let conn;

  try {
    // 1. Database Connection Check
    console.log('\n📦 Checking Local Database...');
    conn = await mysql.createConnection(DB_CONFIG);
    await conn.execute('SELECT 1');
    console.log('✅ MySQL Connection: OK');

    // 2. Fetch Products
    console.log('\n🛍️  Fetching Products from API...');
    // We can't easily auth via script without a valid token generator for the new auth system 
    // unless we login first. Let's try to login.
    
    // Create/Get Test User
    const testUser = {
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User'
    };
    
    // Register (ignore fail if exists)
    try {
        await axios.post(`${API_URL}/auth/register`, testUser);
    } catch (e) {}

    // Login
    console.log('🔑 Logging in...');
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });
    const token = loginRes.data.data.token || loginRes.data.token;
    console.log(`✅ Login Successful (Token length: ${token?.length})`);

    // Get Products
    const prodsRes = await axios.get(`${API_URL}/products`);
    // console.log('Products API Response:', JSON.stringify(prodsRes.data, null, 2));
    
    let products = [];
    if (Array.isArray(prodsRes.data)) {
        products = prodsRes.data;
    } else if (prodsRes.data.items && Array.isArray(prodsRes.data.items)) {
        products = prodsRes.data.items;
    } else if (prodsRes.data.data && Array.isArray(prodsRes.data.data)) {
        products = prodsRes.data.data;
    }

    console.log(`✅ Found ${products.length} products`);
    
    console.log('\n🛒 Creating Order...');
    if (products.length === 0) throw new Error('No products found');
    const product = products[0];
    console.log(`Checking product: ${product.id}`);
    
    // Add to Cart
    try {
      console.log('Adding to cart...');
      await axios.post(`${API_URL}/cart`, {
        product_id: product.id,
        quantity: 1
      }, { headers: { Authorization: `Bearer ${token}` } });
      console.log('Added to cart');
    } catch (e) {
      console.error('Add cart failed:', e.response?.data || e.message);
      throw e;
    }

    // Place Order
    try {
      console.log('Placing order...');
      const orderRes = await axios.post(`${API_URL}/orders`, {
        shipping_address: {
          first_name: 'Test',
          last_name: 'User',
          address: '123 Test St',
          city: 'Cairo',
          country: 'Egypt',
          phone: '01000000000'
        },
        payment_method: 'cod'
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      console.log(`✅ Order Placed! Response Data:`, JSON.stringify(orderRes.data, null, 2));
      const orderId = orderRes.data.data?.id || orderRes.data.id;
      console.log(`✅ Order ID: ${orderId}`);
      
      // 4. Verify ERP Sync
      console.log('\n🔄 Verifying ERP Sync...');
      
      // Wait a moment for sync (it's awaited in the route, but good to be sure)
      const [rows] = await conn.execute('SELECT id, erp_order_id, total FROM orders WHERE id = ?', [orderId]);
      const order = rows[0];

      if (order.erp_order_id) {
        console.log(`✅ ERP Sync SUCCESS! ERP Order ID: ${order.erp_order_id}`);
      } else {
        console.error('❌ ERP Sync FAILED: erp_order_id is null');
        throw new Error('ERP Sync failed');
      }

    } catch (e) {
       console.error('Place order failed:', e.response?.data || e.message);
       throw e;
    }

  } catch (err) {
    console.error(`\n❌ Verification Failed:`, err.response?.data || err.message);
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
}

runE2E();
