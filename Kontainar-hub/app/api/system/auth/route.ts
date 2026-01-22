import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyAuthToken } from '@/lib/auth';
import { userService } from '@/lib/services';
import { generateSSOToken } from '@/lib/sso/sso-token';

const SYSTEM_API_URL = process.env.MAIN_SYSTEM_URL || 'http://localhost:8000';
const SYSTEM_TOKEN_COOKIE = 'system_auth_token';

/**
 * System Authentication Endpoint
 * 
 * Authenticates the hub user with the Laravel backend:
 * 1. Verifies hub auth token
 * 2. Generates SSO token
 * 3. Sends to Laravel backend for Sanctum token
 * 4. Stores Sanctum token in cookie
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Verify hub authentication
    const cookieStore = await cookies();
    const hubToken = cookieStore.get('auth_token')?.value;
    
    if (!hubToken) {
      return NextResponse.json(
        { success: false, message: 'Not authenticated in hub' },
        { status: 401 }
      );
    }
    
    const payload = await verifyAuthToken(hubToken);
    const userId = payload.sub;
    
    // 2. Get full user data
    const user = await userService.getUserById(userId);
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }
    
    // 3. Generate SSO token for backend
    const ssoToken = await generateSSOToken({
      sub: userId,
      role: payload.role,
      email: payload.email,
      is_main_store_admin: user.isMainStoreAdmin ?? false,
      full_name: user.fullName,
      phone: user.phone,
      business_name: user.businessName,
      business_type: user.businessType,
    });
    
    // 4. Authenticate with Laravel backend
    const response = await fetch(`${SYSTEM_API_URL}/api/auth/sso`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ sso_token: ssoToken }),
    });
    
    const data = await response.json();
    
    if (!response.ok || !data.success) {
      console.error('[SystemAuth] Backend auth failed:', data);
      return NextResponse.json(
        { success: false, message: data.message || 'Backend authentication failed' },
        { status: 401 }
      );
    }
    
    // 5. Store backend token in cookie
    const systemToken = data.data?.token;
    const systemUser = data.data?.user;
    
    if (!systemToken) {
      return NextResponse.json(
        { success: false, message: 'No token received from backend' },
        { status: 500 }
      );
    }
    
    // Set system token cookie
    const res = NextResponse.json({
      success: true,
      message: 'System authentication successful',
      data: {
        user: systemUser,
        redirect: data.data?.redirect,
      },
    });
    
    // Cookie options
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookies.set(SYSTEM_TOKEN_COOKIE, systemToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    
    return res;
  } catch (error) {
    console.error('[SystemAuth] Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Authentication failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * Get current system auth status
 */
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SYSTEM_TOKEN_COOKIE)?.value;
    
    if (!token) {
      return NextResponse.json({
        success: true,
        data: { authenticated: false },
      });
    }
    
    // Verify token is still valid by calling backend
    const response = await fetch(`${SYSTEM_API_URL}/api/auth/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });
    
    if (!response.ok) {
      // Token is invalid, clear cookie
      const res = NextResponse.json({
        success: true,
        data: { authenticated: false },
      });
      res.cookies.delete(SYSTEM_TOKEN_COOKIE);
      return res;
    }
    
    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      data: { 
        authenticated: true,
        user: data.data || data,
      },
    });
  } catch (error) {
    console.error('[SystemAuth] Status check failed:', error);
    return NextResponse.json({
      success: true,
      data: { authenticated: false },
    });
  }
}

/**
 * Logout from system
 */
export async function DELETE() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SYSTEM_TOKEN_COOKIE)?.value;
    
    if (token) {
      // Logout from backend
      await fetch(`${SYSTEM_API_URL}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      }).catch(() => {
        // Ignore errors on logout
      });
    }
    
    // Clear cookie
    const res = NextResponse.json({
      success: true,
      message: 'Logged out from system',
    });
    res.cookies.delete(SYSTEM_TOKEN_COOKIE);
    
    return res;
  } catch (error) {
    console.error('[SystemAuth] Logout failed:', error);
    return NextResponse.json(
      { success: false, message: 'Logout failed' },
      { status: 500 }
    );
  }
}
