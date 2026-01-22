import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { errorResponse, successResponse } from '@/lib/api-response';

export async function POST(request) {
  try {
    // Get authenticated user (optional - logout works even if not authenticated)
    const user = await getAuthUser(request);
    
    if (!user) {
      return errorResponse('You are not currently logged in.', 401);
    }

    // For JWT-based auth, logout is handled client-side by removing the token
    // Server-side we just acknowledge the logout request
    // In a more complex system, you could blacklist the token here

    return successResponse(null, 'You have been logged out successfully.');

  } catch (error) {
    console.error('Logout error:', error);
    return errorResponse('Unable to log you out. Please try again.', 500);
  }
}
