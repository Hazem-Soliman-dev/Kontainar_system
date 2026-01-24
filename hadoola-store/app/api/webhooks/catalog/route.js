import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import crypto from 'crypto';

// Reusing atomic upsert logic
async function upsertProduct(item) {
  // 1. Upsert Product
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

  let localProductId;
  if (productResult.insertId && productResult.insertId > 0) {
    localProductId = productResult.insertId;
  } else {
    const existingProduct = await query('SELECT id FROM products WHERE sku = ?', [item.sku]);
    localProductId = existingProduct[0]?.id;
  }

  // 2. Upsert Mapping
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

export async function POST(request) {
  try {
    const body = await request.text();
    const signature = request.headers.get('x-hub-signature');
    const secret = process.env.WEBHOOK_SECRET;

    // Verify signature if secret is set
    if (secret) {
      if (!signature) {
        return NextResponse.json({ message: 'Missing signature' }, { status: 401 });
      }
      
      const hmac = crypto.createHmac('sha256', secret);
      const digest = 'sha256=' + hmac.update(body).digest('hex');
      
      if (signature !== digest) {
        return NextResponse.json({ message: 'Invalid signature' }, { status: 401 });
      }
    }

    const payload = JSON.parse(body);
    const { event, data } = payload;

    // We only care about product.updated or product.created for now
    if (event === 'product.updated' || event === 'product.created') {
      await upsertProduct(data);
      return NextResponse.json({ success: true, message: 'Product updated' });
    }

    return NextResponse.json({ message: 'Event ignored' });

  } catch (error) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
