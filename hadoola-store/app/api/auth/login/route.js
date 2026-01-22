import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { comparePassword, signToken } from '@/lib/auth';
import { errorResponse, successResponse, validateRequired, isValidEmail } from '@/lib/api-response';

export async function POST(request) {
  try {
    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return errorResponse('Invalid JSON request body.', 400);
    }

    // Validate required fields
    const { valid, errors } = validateRequired(body, ['email', 'password']);
    if (!valid) {
      return errorResponse('Please provide email and password.', 422, errors);
    }

    const { email, password } = body;

    // Validate email format
    if (!isValidEmail(email)) {
      return errorResponse('Please enter a valid email address.', 422, {
        email: ['The email format is invalid.']
      });
    }

    // Find user by email
    const users = await query(`
      SELECT id, name, email, password, created_at, updated_at
      FROM users WHERE email = ?
    `, [email.toLowerCase()]);

    const user = users[0];

    if (!user) {
      return errorResponse(
        'No account found with this email address. Please check your email or register for a new account.',
        401
      );
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return errorResponse(
        'The password you entered is incorrect. Please try again or reset your password.',
        401
      );
    }

    // Generate JWT token
    const token = await signToken({ userId: user.id, email: user.email });

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;

    return successResponse({
      user: userWithoutPassword,
      token
    }, 'Welcome back! You have been logged in successfully.');

  } catch (error) {
    console.error('Login error:', error);
    return errorResponse('Unable to log you in at this time. Please try again later.', 500);
  }
}
