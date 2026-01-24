import fs from 'fs';

// Configuration
const BASE_URL = 'http://127.0.0.1:8080/api';
const STORE_ID = 1; // hadoola-store
const SUPPLIER_ID = 1; // Assuming a supplier exists with ID 1
const ADMIN_TOKEN = '6|UsbAgSgh5TPOR1FDclXctwgXLgzxaJCg28aOkYUtcec25792'; 
const SUPPLIER_TOKEN = '7|Xgh6SmauH5e1miw9XDcN341TA4SSp2oD1PoTkbYNd6fe8920';

const logFile = 'test_results.log';
fs.writeFileSync(logFile, '🚀 Starting Comprehensive Hub Integration Test...\n\n');

function log(msg) {
  console.log(msg);
  fs.appendFileSync(logFile, msg + '\n');
}

async function fetchApi(endpoint, description, token = ADMIN_TOKEN) {
  log(`🔹 Testing: ${description} (${endpoint})...`);
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
        const errorText = await response.text();
        log(`   ❌ Failed: HTTP ${response.status} - ${errorText.substring(0, 200)}`);
        return null;
    }

    const json = await response.json();
    const data = json.data; 

    // Handle Pagination structure { data: [...], meta: ... } or just [...]
    const items = (data && data.data) ? data.data : data;
    
    const count = Array.isArray(items) ? items.length : (items ? 1 : 0);
    log(`   ✅ Success! Received ${count} item(s).`);
    
    return items;
  } catch (error) {
    log(`   ❌ Error: ${error.message}`);
    return null;
  }
}

async function runTests() {
  log('--- 👤 TRADER API ---');
  await fetchApi('/v1/sub-stores/my-store', 'Get My Store');
  await fetchApi('/v1/sub-stores/available-stores', 'Get Available Stores');
  await fetchApi(`/v1/sub-stores/${STORE_ID}/dashboard-stats`, 'Get Dashboard Stats');
  
  const orders = await fetchApi(`/v1/sub-stores/${STORE_ID}/orders`, 'Get Orders');
  if (orders && orders.length > 0) {
      log(`      Latest Order ID: ${orders[0].id}`);
      log(`      Total Amount: ${orders[0].total_amount || orders[0].total}`); 
  }

  await fetchApi(`/v1/sub-stores/${STORE_ID}/products`, 'Get Products');

  // --- SUPPLIER ENDPOINTS ---
  log('\n--- 🏭 SUPPLIER API ---');
  await fetchApi('/v1/suppliers/dashboard-stats', 'Get Supplier Dashboard Stats', SUPPLIER_TOKEN);
  await fetchApi('/v1/supplier/products', 'Get Supplier Products', SUPPLIER_TOKEN);
  await fetchApi('/v1/supplier/products/stats', 'Get Product Stats', SUPPLIER_TOKEN);
  await fetchApi('/v1/supplier/orders', 'Get Supplier Orders', SUPPLIER_TOKEN);
  await fetchApi('/v1/supplier/orders/stats', 'Get Order Stats', SUPPLIER_TOKEN);

  log('\n✅ Comprehensive Test Completed.');
}

runTests();
