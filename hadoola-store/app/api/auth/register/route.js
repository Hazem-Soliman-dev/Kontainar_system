import { NextResponse } from 'next/server';
import { query, getCurrentTimestamp } from '@/lib/db';
import { hashPassword, signToken } from '@/lib/auth';
import { errorResponse, successResponse, validateRequired, isValidEmail, isValidPassword } from '@/lib/api-response';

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
    const { valid, errors } = validateRequired(body, ['name', 'email', 'password']);
    if (!valid) {
      return errorResponse('Please fill in all required fields.', 422, errors);
    }

    const { name, email, password } = body;

    // Validate email format
    if (!isValidEmail(email)) {
      return errorResponse('Please enter a valid email address.', 422, {
        email: ['The email format is invalid.']
      });
    }

    // Validate password length
    if (!isValidPassword(password, 8)) {
      return errorResponse('Password must be at least 8 characters long.', 422, {
        password: ['The password must be at least 8 characters.']
      });
    }

    // Check if email already exists
    const existingUsers = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return errorResponse(
        'This email address is already registered. Please use a different email or try logging in.',
        422
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);
    const timestamp = getCurrentTimestamp();

    // Create user
    const result = await query(`
      INSERT INTO users (name, email, password, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `, [name, email.toLowerCase(), hashedPassword, timestamp, timestamp]);

    const userId = result.insertId;

    // Get created user (without password)
    const users = await query(`
      SELECT id, name, email, created_at, updated_at
      FROM users WHERE id = ?
    `, [userId]);
    
    const user = users[0];

    // Generate JWT token
    const token = await signToken({ userId: user.id, email: user.email });

    return successResponse({
      user,
      token
    }, 'Account created successfully! Welcome to our store.', 201);

  } catch (error) {
    console.error('Registration error:', error);
    return errorResponse('Unable to create your account. Please try again later.', 500);
  }
}
