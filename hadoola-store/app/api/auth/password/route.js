import { NextResponse } from 'next/server';
import { query, getCurrentTimestamp } from '@/lib/db';
import { getAuthUser, hashPassword, comparePassword } from '@/lib/auth';
import { errorResponse, successResponse, validateRequired, isValidPassword } from '@/lib/api-response';

// PUT /api/auth/password - Change user password
export async function PUT(request) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You must be logged in to change your password.', 401);
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return errorResponse('Invalid JSON request body.', 400);
    }

    // Validate required fields
    const { valid, errors } = validateRequired(body, ['password']);
    if (!valid) {
      return errorResponse('Please provide new password.', 422, errors);
    }

    const { current_password, password, password_confirmation } = body;

    // If current_password is provided, verify it
    if (current_password) {
      // Get user with password
      const users = await query(
        'SELECT password FROM users WHERE id = ?',
        [user.id]
      );
      const userWithPassword = users[0];
      
      const isCurrentValid = await comparePassword(current_password, userWithPassword.password);
      if (!isCurrentValid) {
        return errorResponse('Your current password is incorrect. Please try again.', 422, {
          current_password: ['The current password is incorrect.']
        });
      }
    }

    // Validate new password
    if (!isValidPassword(password, 8)) {
      return errorResponse('Password must be at least 8 characters long.', 422, {
        password: ['The password must be at least 8 characters.']
      });
    }

    // Check password confirmation if provided
    if (password_confirmation && password !== password_confirmation) {
      return errorResponse('Password confirmation does not match.', 422, {
        password_confirmation: ['The password confirmation does not match.']
      });
    }

    // Hash new password and update
    const hashedPassword = await hashPassword(password);
    const timestamp = getCurrentTimestamp();

    await query(`
      UPDATE users SET password = ?, updated_at = ? WHERE id = ?
    `, [hashedPassword, timestamp, user.id]);

    return successResponse(null, 'Your password has been changed successfully.');

  } catch (error) {
    console.error('Change password error:', error);
    return errorResponse('Unable to change your password. Please try again later.', 500);
  }
}
