import { NextResponse } from 'next/server';
import { query, getCurrentTimestamp } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { errorResponse, successResponse, validateRequired } from '@/lib/api-response';

// GET /api/addresses - Get all addresses for the authenticated user
export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to view your addresses.', 401);
    }

    const addresses = await query(`
      SELECT * FROM addresses 
      WHERE user_id = ? 
      ORDER BY is_default DESC, created_at DESC
    `, [user.id]);

    return successResponse(addresses.map(addr => ({
      ...addr,
      is_default: Boolean(addr.is_default)
    })));

  } catch (error) {
    console.error('Get addresses error:', error);
    return errorResponse('Unable to load your addresses. Please try again later.', 500);
  }
}

// POST /api/addresses - Create a new address
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to add an address.', 401);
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

    const {
      first_name, last_name, company, address, apartment,
      city, country, postal_code, phone, email, is_default = false
    } = body;

    const timestamp = getCurrentTimestamp();

    // If this is the first address, or if is_default is true, 
    // we need to handle other addresses' default status
    const countResults = await query('SELECT COUNT(*) as count FROM addresses WHERE user_id = ?', [user.id]);
    const existingCount = countResults[0]?.count || 0;
    const shouldBeDefault = existingCount === 0 || is_default;

    if (shouldBeDefault) {
      await query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [user.id]);
    }

    const result = await query(`
      INSERT INTO addresses (
        user_id, first_name, last_name, company, address, apartment,
        city, country, postal_code, phone, email, is_default,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      user.id, first_name, last_name, company || null, address, apartment || null,
      city, country, postal_code || null, phone, email || null, shouldBeDefault ? 1 : 0,
      timestamp, timestamp
    ]);

    const newAddresses = await query('SELECT * FROM addresses WHERE id = ?', [result.insertId]);
    const newAddress = newAddresses[0];

    return successResponse({
      ...newAddress,
      is_default: Boolean(newAddress.is_default)
    }, 'Address added successfully.', 201);

  } catch (error) {
    console.error('Create address error:', error);
    return errorResponse('Unable to add address. Please try again later.', 500);
  }
}
