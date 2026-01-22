import { NextResponse } from 'next/server';
import { query, getCurrentTimestamp } from '@/lib/db';
import { getAuthUser, hashPassword, comparePassword } from '@/lib/auth';
import { errorResponse, successResponse, validateRequired, isValidEmail, isValidPassword } from '@/lib/api-response';

// GET /api/auth/profile - Get authenticated user's profile
export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to view your profile.', 401);
    }

    return successResponse({
      user
    });

  } catch (error) {
    console.error('Get profile error:', error);
    return errorResponse('Unable to retrieve your profile information. Please try again later.', 500);
  }
}

// PUT /api/auth/profile - Update user profile
export async function PUT(request) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to update your profile.', 401);
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return errorResponse('Invalid JSON request body.', 400);
    }

    const { name, email } = body;

    // If name provided, validate
    if (name !== undefined && (!name || name.trim().length === 0)) {
      return errorResponse('Name cannot be empty.', 422, {
        name: ['The name field is required.']
      });
    }

    // If email provided, validate
    if (email !== undefined) {
      if (!isValidEmail(email)) {
        return errorResponse('Please enter a valid email address.', 422, {
          email: ['The email format is invalid.']
        });
      }

      // Check if email is being changed and if it's already taken
      if (email.toLowerCase() !== user.email.toLowerCase()) {
        const existingUsers = await query(
          'SELECT id FROM users WHERE email = ? AND id != ?',
          [email.toLowerCase(), user.id]
        );
        
        if (existingUsers.length > 0) {
          return errorResponse(
            'This email address is already registered. Please use a different email.',
            422
          );
        }
      }
    }

    // Update user
    const timestamp = getCurrentTimestamp();
    const updateFields = [];
    const updateValues = [];

    if (name !== undefined) {
      updateFields.push('name = ?');
      updateValues.push(name.trim());
    }
    if (email !== undefined) {
      updateFields.push('email = ?');
      updateValues.push(email.toLowerCase());
    }
    updateFields.push('updated_at = ?');
    updateValues.push(timestamp);
    updateValues.push(user.id);

    if (updateFields.length > 1) { // More than just updated_at
      await query(`
        UPDATE users SET ${updateFields.join(', ')} WHERE id = ?
      `, updateValues);
    }

    // Get updated user
    const users = await query(`
      SELECT id, name, email, created_at, updated_at
      FROM users WHERE id = ?
    `, [user.id]);

    return successResponse({
      user: users[0]
    }, 'Your profile has been updated successfully.');

  } catch (error) {
    console.error('Update profile error:', error);
    return errorResponse('An error occurred while updating your profile. Please try again.', 500);
  }
}
