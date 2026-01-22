import { NextResponse } from 'next/server';
import { query, getCurrentTimestamp } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { errorResponse, successResponse, validateRequired } from '@/lib/api-response';

// GET /api/wishlist - Get user's wishlist
export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to view your wishlist.', 401);
    }

    // Get wishlist items with product details
    const items = await query(`
      SELECT 
        w.id, w.product_id, w.created_at,
        p.title_en, p.title_ar, p.price, p.compare_price, p.img_src, p.is_available
      FROM wishlists w
      JOIN products p ON w.product_id = p.id
      WHERE w.user_id = ?
      ORDER BY w.created_at DESC
    `, [user.id]);

    const wishlistItems = items.map(item => ({
      id: item.id,
      productId: item.product_id,
      addedAt: item.created_at,
      product: {
        id: item.product_id,
        title: item.title_en,
        title_en: item.title_en,
        title_ar: item.title_ar,
        price: item.price,
        compareAtPrice: item.compare_price,
        imgSrc: item.img_src,
        isAvailable: Boolean(item.is_available)
      }
    }));

    return successResponse(wishlistItems);

  } catch (error) {
    console.error('Get wishlist error:', error);
    return errorResponse('Unable to load your wishlist. Please try again later.', 500);
  }
}

// POST /api/wishlist - Add product to wishlist
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to add items to your wishlist.', 401);
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return errorResponse('Invalid JSON request body.', 400);
    }

    const { valid, errors } = validateRequired(body, ['product_id']);
    if (!valid) {
      return errorResponse('Product ID is required.', 422, errors);
    }

    const { product_id } = body;

    // Check product exists
    const products = await query('SELECT id, title_en FROM products WHERE id = ?', [product_id]);
    if (products.length === 0) {
      return errorResponse('Product not found.', 404);
    }

    // Check if already in wishlist
    const existingItems = await query(
      'SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?',
      [user.id, product_id]
    );

    if (existingItems.length > 0) {
      return successResponse({ id: existingItems[0].id, productId: product_id }, 'Product is already in your wishlist.');
    }

    // Add to wishlist
    const timestamp = getCurrentTimestamp();
    const result = await query(`
      INSERT INTO wishlists (user_id, product_id, created_at)
      VALUES (?, ?, ?)
    `, [user.id, product_id, timestamp]);

    return successResponse({
      id: result.insertId,
      productId: product_id
    }, 'Product added to your wishlist.', 201);

  } catch (error) {
    console.error('Add to wishlist error:', error);
    return errorResponse('Unable to add product to wishlist. Please try again later.', 500);
  }
}
