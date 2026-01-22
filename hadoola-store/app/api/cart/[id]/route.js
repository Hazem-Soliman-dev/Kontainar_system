import { NextResponse } from 'next/server';
import { query, getCurrentTimestamp } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { errorResponse, validateRequired } from '@/lib/api-response';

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

// PUT /api/cart/[id] - Update cart item quantity
export async function PUT(request, { params }) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to update your cart.', 401);
    }

    const { id } = await params;
    const itemId = parseInt(id, 10);
    
    if (isNaN(itemId) || itemId <= 0) {
      return errorResponse('Invalid cart item ID.', 400);
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return errorResponse('Invalid JSON request body.', 400);
    }

    const { valid, errors } = validateRequired(body, ['quantity']);
    if (!valid) {
      return errorResponse('Quantity is required.', 422, errors);
    }

    const quantity = parseInt(body.quantity, 10);
    if (isNaN(quantity) || quantity < 1 || quantity > 100) {
      return errorResponse('Quantity must be between 1 and 100.', 422);
    }

    // Get cart and item
    const carts = await query('SELECT * FROM carts WHERE user_id = ?', [user.id]);
    const cart = carts[0];
    if (!cart) {
      return errorResponse('Cart not found.', 404);
    }

    const items = await query(`
      SELECT ci.*, p.stock, p.title_en
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.id = ? AND ci.cart_id = ?
    `, [itemId, cart.id]);
    
    const item = items[0];

    if (!item) {
      return errorResponse(
        'The item you are trying to update could not be found in your cart.',
        404
      );
    }

    // Check stock
    if (item.stock !== null && quantity > item.stock) {
      return errorResponse(
        `Only ${item.stock} item(s) available in stock.`,
        400
      );
    }

    // Update quantity
    const timestamp = getCurrentTimestamp();
    await query(`
      UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?
    `, [quantity, timestamp, itemId]);

    // Return updated cart
    const updatedItems = await getCartWithItems(cart.id);
    const subtotal = updatedItems.reduce((sum, i) => sum + (parseFloat(i.price) * i.quantity), 0);

    return successResponse({
      id: cart.id,
      items: updatedItems,
      itemCount: updatedItems.length,
      subtotal: subtotal
    }, 'Cart updated.');

  } catch (error) {
    console.error('Update cart item error:', error);
    return errorResponse('Unable to update cart item. Please try again later.', 500);
  }
}

// DELETE /api/cart/[id] - Remove item from cart
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to remove items from your cart.', 401);
    }

    const { id } = await params;
    const itemId = parseInt(id, 10);
    
    if (isNaN(itemId) || itemId <= 0) {
      return errorResponse('Invalid cart item ID.', 400);
    }

    // Get cart
    const carts = await query('SELECT * FROM carts WHERE user_id = ?', [user.id]);
    const cart = carts[0];
    if (!cart) {
      return errorResponse('Cart not found.', 404);
    }

    // Check if item exists in user's cart
    const items = await query(
      'SELECT * FROM cart_items WHERE id = ? AND cart_id = ?',
      [itemId, cart.id]
    );

    if (!items || items.length === 0) {
      return errorResponse(
        'The item you are trying to remove could not be found in your cart.',
        404
      );
    }

    // Remove item
    await query('DELETE FROM cart_items WHERE id = ?', [itemId]);

    // Return updated cart
    const updatedItems = await getCartWithItems(cart.id);
    const subtotal = updatedItems.reduce((sum, i) => sum + (parseFloat(i.price) * i.quantity), 0);

    return successResponse({
      id: cart.id,
      items: updatedItems,
      itemCount: updatedItems.length,
      subtotal: subtotal
    }, 'Item removed from cart.');

  } catch (error) {
    console.error('Remove cart item error:', error);
    return errorResponse('Unable to remove item from cart. Please try again later.', 500);
  }
}
