import axios from 'axios';
import { query } from '../lib/db.js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const ERP_BASE_URL = process.env.ERP_BASE_URL;
const TENANT_ID = process.env.ERP_TENANT_ID;
const API_TOKEN = process.env.ERP_API_TOKEN;

async function syncCatalog() {
  console.log('Starting Catalog Sync...');

  if (!ERP_BASE_URL || !TENANT_ID || !API_TOKEN) { // Minimal check, API_TOKEN might be empty initially if not set in env yet
     console.warn('Missing ERP connection details in .env.local');
     // Proceeding might fail, but let's try or just log
  }

  let page = 1;
  let hasMore = true;
  let totalSynced = 0;

  try {
    while (hasMore) {
      console.log(`Fetching page ${page}...`);
      
      // In a real scenario, we might want to use a cursor or 'since' timestamp
      // For full sync, we just page through.
      const url = `${ERP_BASE_URL}/v1/integration/${TENANT_ID}/products?page=${page}`;
      
      const response = await axios.get(url, {
        headers: { 'X-Tenant-Token': API_TOKEN }
      });

      const { data, meta } = response.data;

      if (!data || data.length === 0) {
        hasMore = false;
        break;
      }

      for (const item of data) {
        await upsertProduct(item);
      }

      totalSynced += data.length;
      
      if (page >= meta.last_page) {
        hasMore = false;
      } else {
        page++;
      }
    }

    console.log(`Sync complete. Total products synced: ${totalSynced}`);

  } catch (error) {
    console.error('Sync failed:', error.response?.data || error.message);
  }
}

async function upsertProduct(item) {
  // Atomic upsert using INSERT ON DUPLICATE KEY UPDATE
  // This prevents race conditions when running concurrent syncs
  
  // 1. Upsert Product using SKU as unique key
  const productResult = await query(
    `INSERT INTO products (
      title_en, title_ar, description_en, description_ar,
      price, stock, img_src, sku, is_available, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NOW(), NOW())
    ON DUPLICATE KEY UPDATE
      title_en = VALUES(title_en),
      title_ar = VALUES(title_ar),
      description_en = VALUES(description_en),
      description_ar = VALUES(description_ar),
      price = VALUES(price),
      stock = VALUES(stock),
      img_src = VALUES(img_src),
      updated_at = NOW()`,
    [
      item.name.en || '', 
      item.name.ar || '', 
      item.description.en || '', 
      item.description.ar || '',
      item.price, 
      item.stock, 
      item.image, 
      item.sku
    ]
  );

  // Get the product ID (either from insert or existing)
  let localProductId;
  if (productResult.insertId && productResult.insertId > 0) {
    // New insert
    localProductId = productResult.insertId;
  } else {
    // Was an update, need to fetch the ID
    const existingProduct = await query('SELECT id FROM products WHERE sku = ?', [item.sku]);
    localProductId = existingProduct[0]?.id;
  }

  // 2. Upsert Mapping - atomic insert with product_id FK
  await query(
    `INSERT INTO product_mapping (erp_product_id, product_id, local_sku, last_synced)
     VALUES (?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE
       product_id = VALUES(product_id),
       local_sku = VALUES(local_sku),
       last_synced = NOW()`,
    [item.erp_product_id, localProductId, item.sku]
  );

  return localProductId;
}

syncCatalog();
