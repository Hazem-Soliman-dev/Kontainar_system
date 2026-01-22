import { NextResponse } from 'next/server';
import { query, getCurrentTimestamp } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { errorResponse, validateRequired } from '@/lib/api-response';

// PUT /api/addresses/[id] - Update an existing address
export async function PUT(request, { params }) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to update an address.', 401);
    }

    const { id } = await params;
    const addressId = parseInt(id, 10);
    
    if (isNaN(addressId) || addressId <= 0) {
      return errorResponse('Invalid address ID.', 400);
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return errorResponse('Invalid JSON request body.', 400);
    }

    // Validate required fields
    const requiredFields = [
      'first_name', 'last_name', 'address', 'city', 'country', 'phone'
    ];
    const { valid, errors } = validateRequired(body, requiredFields);
    if (!valid) {
      return errorResponse('Please fill in all required fields.', 422, errors);
    }

    // Check if address exists and belongs to user
    const addresses = await query('SELECT * FROM addresses WHERE id = ? AND user_id = ?', [addressId, user.id]);
    const address = addresses[0];
    if (!address) {
      return errorResponse('Address not found.', 404);
    }

    const {
      first_name, last_name, company, address: street_address, apartment,
      city, country, postal_code, phone, email, is_default = false
    } = body;

    const timestamp = getCurrentTimestamp();

    // If is_default is true, we need to handle other addresses' default status
    if (is_default && !address.is_default) {
      await query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [user.id]);
    }

    await query(`
      UPDATE addresses SET 
        first_name = ?, last_name = ?, company = ?, address = ?, apartment = ?,
        city = ?, country = ?, postal_code = ?, phone = ?, email = ?, is_default = ?,
        updated_at = ?
      WHERE id = ? AND user_id = ?
    `, [
      first_name, last_name, company || null, street_address, apartment || null,
      city, country, postal_code || null, phone, email || null, (is_default || address.is_default) ? 1 : 0,
      timestamp, addressId, user.id
    ]);

    const updatedAddresses = await query('SELECT * FROM addresses WHERE id = ?', [addressId]);
    const updatedAddress = updatedAddresses[0];

    return NextResponse.json({
      success: true,
      message: 'Address updated successfully.',
      data: {
        ...updatedAddress,
        is_default: Boolean(updatedAddress.is_default)
      }
    });

  } catch (error) {
    console.error('Update address error:', error);
    return errorResponse('Unable to update address. Please try again later.', 500);
  }
}

// DELETE /api/addresses/[id] - Delete an address
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to delete an address.', 401);
    }

    const { id } = await params;
    const addressId = parseInt(id, 10);
    
    if (isNaN(addressId) || addressId <= 0) {
      return errorResponse('Invalid address ID.', 400);
    }

    // Check if address exists and belongs to user
    const addresses = await query('SELECT * FROM addresses WHERE id = ? AND user_id = ?', [addressId, user.id]);
    const address = addresses[0];
    if (!address) {
      return errorResponse('Address not found.', 404);
    }

    await query('DELETE FROM addresses WHERE id = ?', [addressId]);

    // If we deleted the default address, set another one as default if it exists
    if (address.is_default) {
      const otherAddresses = await query('SELECT id FROM addresses WHERE user_id = ? LIMIT 1', [user.id]);
      if (otherAddresses.length > 0) {
        await query('UPDATE addresses SET is_default = 1 WHERE id = ?', [otherAddresses[0].id]);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Address deleted successfully.'
    });

  } catch (error) {
    console.error('Delete address error:', error);
    return errorResponse('Unable to delete address. Please try again later.', 500);
  }
}
