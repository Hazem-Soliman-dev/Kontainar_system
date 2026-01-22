/**
 * Database Seed Script
 * Run with: node lib/seed.js
 * 
 * This script seeds the database with products and categories from the data files.
 */

import { query, getCurrentTimestamp, getConnection } from './db.js';
import { allProducts } from '../data/products.js';
import { collections } from '../data/categories.js';

async function seedCategories() {
  console.log('Seeding categories...');
  
  const timestamp = getCurrentTimestamp();
  let count = 0;

  // First pass: insert all categories from collections
  for (let i = 0; i < collections.length; i++) {
    const category = collections[i];
    if (!category.title) continue;
    
    const id = i + 1; // Generate ID since collections don't have IDs
    const slug = category.slug || category.title.toLowerCase().replace(/\s+/g, '-');
    
    await query(`
      INSERT INTO categories (id, name_en, name_ar, slug, description, image, parent_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        name_en = VALUES(name_en), 
        name_ar = VALUES(name_ar),
        slug = VALUES(slug),
        updated_at = VALUES(updated_at)
    `, [
      id,
      category.title,
      category.title_ar || category.title,
      slug,
      category.description || null,
      category.imgSrc || category.image || null,
      null,
      timestamp,
      timestamp
    ]);
    count++;
  }

  console.log(`  Seeded ${count} categories`);
}

async function seedProducts() {
  console.log('Seeding products...');
  
  const timestamp = getCurrentTimestamp();
  let count = 0;

  for (const product of allProducts) {
    if (!product || !product.id) continue;
    
    try {
      // Handle images array
      let imagesJson = null;
      if (product.imgSrcItem || product.images) {
        const images = product.imgSrcItem || product.images || [];
        imagesJson = JSON.stringify(Array.isArray(images) ? images : [images]);
      }
      
      // Handle tags array
      let tagsJson = null;
      if (product.filterCategories || product.tags) {
        const tags = product.filterCategories || product.tags || [];
        tagsJson = JSON.stringify(Array.isArray(tags) ? tags : [tags]);
      }
      
      await query(`
        INSERT INTO products (
          id, title_en, title_ar, description_en, description_ar,
          price, compare_price, img_src, images, brand, sku,
          stock, is_available, rating, reviews_count, tags,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          title_en = VALUES(title_en),
          price = VALUES(price),
          stock = VALUES(stock),
          updated_at = VALUES(updated_at)
      `, [
        product.id,
        product.title || product.title_en || `Product ${product.id}`,
        product.title_ar || product.title || null,
        product.description || product.description_en || null,
        product.description_ar || null,
        parseFloat(product.price) || 0,
        product.compareAtPrice ? parseFloat(product.compareAtPrice) : null,
        product.imgSrc || product.img_src || null,
        imagesJson,
        product.brand || null,
        product.sku || null,
        product.stock !== undefined ? product.stock : null,
        product.isAvailable !== false ? 1 : 0,
        product.rating || 0,
        product.reviews || 0,
        tagsJson,
        timestamp,
        timestamp
      ]);
      
      // Link to category if exists
      if (product.category) {
        const categorySlug = typeof product.category === 'string' 
          ? product.category.toLowerCase().replace(/\s+/g, '-')
          : null;
        
        if (categorySlug) {
          const categories = await query('SELECT id FROM categories WHERE slug = ?', [categorySlug]);
          const category = categories[0];
          if (category) {
            await query(`
              INSERT IGNORE INTO category_product (category_id, product_id)
              VALUES (?, ?)
            `, [category.id, product.id]);
          }
        }
      }
      
      count++;
      if (count % 100 === 0) console.log(`  Seeded ${count} products...`);
    } catch (err) {
      console.error(`  Failed to seed product ID ${product.id}:`, err.message);
    }
  }

  console.log(`  Seeded ${count} products`);
}

async function seed() {
  console.log('Starting database seed...\n');
  
  try {
    const connection = await getConnection();
    try {
      await connection.beginTransaction();
      
      console.log('Seeding categories...');
      await seedCategories();
      
      console.log('Seeding products...');
      await seedProducts();
      
      await connection.commit();
      console.log('\n✓ Database seeding complete!');
    } catch (error) {
      await connection.rollback();
      console.error('\n✗ Seeding failed:', error.message);
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Connection failed:', error.message);
  }
}

// Run if called directly
// seed(); // Commented out to prevent accidental re-seed if imported

export { seed };
