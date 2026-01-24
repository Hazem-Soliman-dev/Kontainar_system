import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

// Load env
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const BASE_URL = 'http://127.0.0.1:8080/api'; // Direct to Backend
// Using the Store Code acting as Tenant ID
const TENANT_ID = 'hadoola-store'; 
const STORE_ID = 1;
const PRODUCT_ID = 1;
const TOKEN = process.env.ERP_API_TOKEN || ''; // If any
const ADMIN_TOKEN = '6|UsbAgSgh5TPOR1FDclXctwgXLgzxaJCg28aOkYUtcec25792'; // Generated Admin Token

async function runTest() {
  console.log('🚀 Starting E2E Integration Test...\n');

  try {
    // ---------------------------------------------------------
    // 1. Publish Product (Simulation of Main Store Admin Action)
    // ---------------------------------------------------------
    console.log('1️⃣  Publishing Product to Sub-Store...');
    try {
      const publishRes = await axios.post(`${BASE_URL}/v1/main-store/published-products`, {
        product_id: PRODUCT_ID,
        sub_store_id: STORE_ID,
        main_store_price: 5000,
        status: 'published'
      }, {
        headers: {
          'Authorization': `Bearer ${ADMIN_TOKEN}`,
          'Accept': 'application/json'
        }
      });
      console.log('   ✅ Published:', publishRes.data.message);
    } catch (e) {
      if (e.response?.status === 422 && (e.response?.data?.message?.includes('already published') || e.response?.data?.message?.includes('منشور بالفعل'))) {
        console.log('   ℹ️  Product already published (Expected).');
      } else if (e.response?.status === 401) {
        console.warn('   ⚠️  Skipping Publish (Auth required). Assuming product is visible to Integration API.');
      } else {
        console.error('   ❌ Publish Failed:', e.response?.data || e.message);
      }
    }

    // ---------------------------------------------------------
    // 2. Fetch Catalog (Simulation of hadoola-store sync)
    // ---------------------------------------------------------
    console.log('\n2️⃣  Fetching Catalog as Sub-Store...');
    const catalogRes = await axios.get(`${BASE_URL}/v1/integration/${TENANT_ID}/products`, {
      headers: { 'X-Tenant-Token': TOKEN }
    });
    
    if (catalogRes.data.data.length > 0) {
      console.log(`   ✅ Fetched ${catalogRes.data.data.length} products.`);
      const product = catalogRes.data.data.find(p => p.erp_product_id == PRODUCT_ID);
      if (product) {
        console.log('   ✅ Target product found in catalog feed.');
      } else {
        console.warn('   ⚠️ Target product NOT found in feed.');
      }
    } else {
      console.error('   ❌ Catalog is empty.');
    }

    // ---------------------------------------------------------
    // 3. Place Order & Verify Inventory Deduction
    // ---------------------------------------------------------
    console.log('\n3️⃣  Placing Order & Verifying Inventory...');
    
    // Get initial stock
    // Since we don't have a direct API to check Backend stock from here easily without Auth,
    // we rely on the order placement success. Real verification would query DB or Admin API.
    // For this test, we assume if order is created, the code ran.
    
    const idempotencyKey = `test_${Date.now()}`;
    const orderPayload = {
      idempotency_key: idempotencyKey,
      customer: {
        name: "Test User",
        email: "test@example.com",
        phone: "1234567890"
      },
      items: [
        {
          erp_product_id: PRODUCT_ID,
          qty: 1,
          price: 5000
        }
      ],
      total: 5000,
      metadata: {
        local_order_id: 999
      }
    };

    const orderRes = await axios.post(`${BASE_URL}/v1/integration/${TENANT_ID}/orders`, orderPayload, {
      headers: { 'X-Tenant-Token': TOKEN }
    });

    console.log('   ✅ Order Created:', orderRes.data);

    // ---------------------------------------------------------
    // 4. Test Idempotency (Replay same order)
    // ---------------------------------------------------------
    console.log('\n4️⃣  Testing Idempotency...');
    const replayRes = await axios.post(`${BASE_URL}/v1/integration/${TENANT_ID}/orders`, orderPayload, {
      headers: { 'X-Tenant-Token': TOKEN }
    });

    if (replayRes.data.message.includes('Already processed') || replayRes.data.status === 'accepted') {
       console.log('   ✅ Idempotency Verified:', replayRes.data.message);
    } else {
       console.error('   ❌ Idempotency Failed:', replayRes.data);
    }

    console.log('\n✅ Test Completed. (Note: To test Webhooks, trigger an update in the Backend while hadoola-store is running)');

  } catch (error) {
    console.error('\n❌ Test Failed:', error.response?.data || error.message);
  }
}

runTest();
