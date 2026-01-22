import { NextResponse } from 'next/server';
import { query, getConnection, getCurrentTimestamp } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { errorResponse } from '@/lib/api-response';

// PUT /api/addresses/[id]/set-default - Set an address as the default shipping address
export async function PUT(request, { params }) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to perform this action.', 401);
    }

    const { id } = await params;
    const addressId = parseInt(id, 10);
    
    if (isNaN(addressId) || addressId <= 0) {
      return errorResponse('Invalid address ID.', 400);
    }

    // Check if address exists and belongs to user
    const addresses = await query('SELECT id FROM addresses WHERE id = ? AND user_id = ?', [addressId, user.id]);
    if (addresses.length === 0) {
      return errorResponse('Address not found.', 404);
    }

    const timestamp = getCurrentTimestamp();
    const connection = await getConnection();

    try {
      await connection.beginTransaction();

      // Set all user's addresses to non-default
      await connection.execute('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [user.id]);
      
      // Set specified address as default
      await connection.execute(`
        UPDATE addresses 
        SET is_default = 1, updated_at = ? 
        WHERE id = ?
      `, [timestamp, addressId]);

      await connection.commit();
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }

    return NextResponse.json({
      success: true,
      message: 'Default address updated successfully.'
    });

  } catch (error) {
    console.error('Set default address error:', error);
    return errorResponse('Unable to set default address. Please try again later.', 500);
  }
}
