import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { errorResponse, successResponse } from '@/lib/api-response';

// DELETE /api/wishlist/[productId] - Remove product from wishlist
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to remove items from your wishlist.', 401);
    }

    const { productId } = await params;
    const productIdNum = parseInt(productId, 10);
    
    if (isNaN(productIdNum) || productIdNum <= 0) {
      return errorResponse('Invalid product ID.', 400);
    }

    // Check if in wishlist
    const items = await query(
      'SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?',
      [user.id, productIdNum]
    );
    const item = items[0];

    if (!item) {
      return errorResponse(
        'Product not found in your wishlist.',
        404
      );
    }

    // Remove from wishlist
    await query('DELETE FROM wishlists WHERE id = ?', [item.id]);

    return successResponse(null, 'Product removed from your wishlist.');

  } catch (error) {
    console.error('Remove from wishlist error:', error);
    return errorResponse('Unable to remove product from wishlist. Please try again later.', 500);
  }
}
