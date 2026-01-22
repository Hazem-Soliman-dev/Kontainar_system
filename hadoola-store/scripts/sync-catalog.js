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
  // 1. Upsert into Products
  // We map text fields. Images might need handling (download or link).
  // For MVP, we link.

  const productName = item.name.en || item.name.ar; // Fallback
  const productDesc = item.description.en || item.description.ar;
  
  // Check if product exists via mapping
  const mapping = await query(
    'SELECT * FROM product_mapping WHERE erp_product_id = ?', 
    [item.erp_product_id]
  );
  
  let localProductId = null;

  if (mapping.length > 0) {
    // Update existing
    localProductId = mapping[0].id; // Wait, mapping uses mapped IDs? No, usually mapping links ERP ID to LOCAL ID.
    // My schema for product_mapping has id, erp_product_id, local_sku. 
    // It actually lacks 'product_id' FK to products table! 
    // Wait, let me check schema.sql again in memory or implicitly.
    // The previous schema I wrote:
    // CREATE TABLE IF NOT EXISTS product_mapping (
    //   id BIGINT AUTO_INCREMENT PRIMARY KEY,
    //   erp_product_id VARCHAR(128) NOT NULL,
    //   local_sku VARCHAR(128) NOT NULL,
    //   last_synced TIMESTAMP NULL,
    //   UNIQUE(erp_product_id)
    // );
    // It just maps ID to SKU. So we find product by SKU in products table.
    
    // Let's assume SKU is unique locally too.
  }

  // Upsert Product Logic
  // We use SKU as the join key if mapping isn't strict yet, or we assume SKU 'SKU100' is same.
  const existingProduct = await query('SELECT id FROM products WHERE sku = ?', [item.sku]);

  if (existingProduct.length > 0) {
    // UPDATE
    await query(
      `UPDATE products SET 
        title_en = ?, title_ar = ?, description_en = ?, description_ar = ?,
        price = ?, stock = ?, img_src = ?, updated_at = NOW()
       WHERE sku = ?`,
      [
        item.name.en, item.name.ar, item.description.en, item.description.ar,
        item.price, item.stock, item.image, item.sku
      ]
    );
    localProductId = existingProduct[0].id;
  } else {
    // INSERT
    const result = await query(
      `INSERT INTO products (
        title_en, title_ar, description_en, description_ar,
        price, stock, img_src, sku, is_available
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        item.name.en, item.name.ar, item.description.en, item.description.ar,
        item.price, item.stock, item.image, item.sku
      ]
    );
    localProductId = result.insertId;
  }

  // Update Mapping
  if (mapping.length === 0) {
     await query(
       'INSERT INTO product_mapping (erp_product_id, local_sku, last_synced) VALUES (?, ?, NOW())',
       [item.erp_product_id, item.sku]
     );
  } else {
     await query(
       'UPDATE product_mapping SET last_synced = NOW() WHERE erp_product_id = ?',
       [item.erp_product_id]
     );
  }
}

syncCatalog();
