// Configuration
const BASE_URL = 'http://127.0.0.1:8080/api';
const STORE_ID = 1; // hadoola-store
const ADMIN_TOKEN = '6|UsbAgSgh5TPOR1FDclXctwgXLgzxaJCg28aOkYUtcec25792'; // From previous step

async function testHubIntegration() {
  console.log('🚀 Starting Hub Integration Test...\n');

  try {
    // 1. Fetch Orders for the Sub-Store (simulating Hub Trader Dashboard)
    console.log(`1️⃣  Fetching Orders for Store #${STORE_ID} via Hub API path...`);
    
    // The Hub uses: GET /v1/sub-stores/{storeId}/orders
    const url = `${BASE_URL}/v1/sub-stores/${STORE_ID}/orders`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const data = await response.json();

    // Laravel Paginator Structure: { success: true, data: { data: [...] } }
    const orders = data.data.data || data.data; 

    console.log(`   ✅ Success! Found ${orders.length} orders.`);
    
    // 2. Verify Data Integrity
    if (orders.length > 0) {
      const latestOrder = orders[0];
      console.log('   📦 Latest Order details:');
      console.log(`      - ID: ${latestOrder.id}`);
      console.log(`      - Total: ${latestOrder.total}`);
      console.log(`      - Status: ${latestOrder.status}`);
      console.log(`      - Created At: ${latestOrder.created_at}`);
      
      console.log('\n   ✅ Hub can successfully read Sub-Store orders from Backend.');
    } else {
      console.warn('   ⚠️  No orders found. Run hadoola-store test first to create one.');
    }

  } catch (error) {
    console.error('   ❌ Error:', error.message);
  }
}

testHubIntegration();
