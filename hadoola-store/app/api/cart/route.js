import { NextResponse } from 'next/server';
import { query, getCurrentTimestamp } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { errorResponse, successResponse, validateRequired } from '@/lib/api-response';

// Helper to get or create cart for user
async function getOrCreateCart(userId) {
  const carts = await query('SELECT * FROM carts WHERE user_id = ?', [userId]);
  let cart = carts[0];
  
  if (!cart) {
    const timestamp = getCurrentTimestamp();
    const result = await query(`
      INSERT INTO carts (user_id, created_at, updated_at)
      VALUES (?, ?, ?)
    `, [userId, timestamp, timestamp]);
    
    const newCarts = await query('SELECT * FROM carts WHERE id = ?', [result.insertId]);
    cart = newCarts[0];
  }
  
  return cart;
}

// Helper to get cart with items
async function getCartWithItems(cartId) {
  const items = await query(`
    SELECT 
      ci.id, ci.product_id, ci.product_variant_id, ci.quantity, ci.price,
      p.title_en, p.title_ar, p.img_src, p.stock, p.is_available
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.cart_id = ?
  `, [cartId]);
  
  return items.map(item => ({
    id: item.id,
    productId: item.product_id,
    variantId: item.product_variant_id,
    quantity: item.quantity,
    price: item.price,
    product: {
      id: item.product_id,
      title: item.title_en,
      title_en: item.title_en,
      title_ar: item.title_ar,
      imgSrc: item.img_src,
      stock: item.stock,
      isAvailable: Boolean(item.is_available)
    }
  }));
}

// GET /api/cart - Get user's cart
export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to view your cart.', 401);
    }

    const cart = await getOrCreateCart(user.id);
    const items = await getCartWithItems(cart.id);
    
    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);

    return successResponse({
      id: cart.id,
      items: items,
      itemCount: items.length,
      subtotal: subtotal
    });

  } catch (error) {
    console.error('Get cart error:', error);
    return errorResponse('Unable to load your cart. Please try again later.', 500);
  }
}

// POST /api/cart - Add item to cart
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to add items to your cart.', 401);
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

    const { product_id, quantity = 1, product_variant_id = null } = body;

    // Check product exists
    const products = await query('SELECT * FROM products WHERE id = ?', [product_id]);
    const product = products[0];
    if (!product) {
      return errorResponse(
        'The product you are trying to add could not be found. It may have been removed.',
        404
      );
    }

    // Check availability
    if (!product.is_available) {
      return errorResponse(
        'This product is currently unavailable. Please check back later.',
        400
      );
    }

    // Check stock
    if (product.stock !== null && quantity > product.stock) {
      return errorResponse(
        `Only ${product.stock} item(s) available in stock.`,
        400
      );
    }

    const cart = await getOrCreateCart(user.id);
    const timestamp = getCurrentTimestamp();

    // Check if item already in cart
    const existingItems = await query(`
      SELECT * FROM cart_items 
      WHERE cart_id = ? AND product_id = ? AND (product_variant_id = ? OR (product_variant_id IS NULL AND ? IS NULL))
    `, [cart.id, product_id, product_variant_id, product_variant_id]);
    
    const existingItem = existingItems[0];

    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity;
      
      // Check stock for new quantity
      if (product.stock !== null && newQuantity > product.stock) {
        return errorResponse(
          `Only ${product.stock} item(s) available in stock. You already have ${existingItem.quantity} in your cart.`,
          400
        );
      }
      
      await query(`
        UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?
      `, [newQuantity, timestamp, existingItem.id]);
    } else {
      // Add new item
      await query(`
        INSERT INTO cart_items (cart_id, product_id, product_variant_id, quantity, price, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [cart.id, product_id, product_variant_id, quantity, product.price, timestamp, timestamp]);
    }

    // Return updated cart
    const items = await getCartWithItems(cart.id);
    const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);

    return successResponse({
      id: cart.id,
      items: items,
      itemCount: items.length,
      subtotal: subtotal
    }, 'Item added to cart.');

  } catch (error) {
    console.error('Add to cart error:', error);
    return errorResponse('Unable to add item to cart. Please try again later.', 500);
  }
}

// DELETE /api/cart - Clear entire cart
export async function DELETE(request) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to clear your cart.', 401);
    }

    const carts = await query('SELECT * FROM carts WHERE user_id = ?', [user.id]);
    const cart = carts[0];
    
    if (cart) {
      await query('DELETE FROM cart_items WHERE cart_id = ?', [cart.id]);
    }

    return successResponse(null, 'Your cart has been cleared successfully.');

  } catch (error) {
    console.error('Clear cart error:', error);
    return errorResponse('Unable to clear your cart. Please try again later.', 500);
  }
}
