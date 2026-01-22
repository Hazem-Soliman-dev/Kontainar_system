import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '@/lib/auth';
import { subscriptionService, userService } from '@/lib/services';
import { generateSSOToken } from '@/lib/sso/sso-token';

/**
 * SSO Redirect Endpoint
 * 
 * Handles redirect from Hub to Main System:
 * 1. Verify user is authenticated in Hub
 * 2. Check subscription status (active/trial)
 * 3. Generate SSO JWT token with full user data
 * 4. Redirect to Main System with token
 */
export async function GET(request: NextRequest) {
  try {
    // 1. Verify user is authenticated
    const token = request.cookies.get('auth_token')?.value;
    if (!token) {
      return NextResponse.redirect(new URL('/login?error=not_authenticated', request.url));
    }
    
    const payload = await verifyAuthToken(token);
    const userId = payload.sub;
    
    // 2. Check subscription status (using Prisma-based service)
    const subscription = await subscriptionService.getUserSubscription(userId);
    
    const isActive = 
      subscription.status === 'active' || 
      (subscription.status === 'trial' && subscription.isTrialActive);
    
    if (!isActive) {
      return NextResponse.redirect(new URL('/subscription/expired', request.url));
    }
    
    // 3. Fetch full user data for SSO token
    const user = await userService.getUserById(userId);
    
    // 4. Generate SSO token with full user data
    const ssoToken = await generateSSOToken({
      sub: userId,
      role: payload.role,
      email: payload.email,
      is_main_store_admin: user?.isMainStoreAdmin ?? payload.isMainStoreAdmin ?? false,
      // Include business fields for System sync
      full_name: user?.fullName ?? payload.email,
      phone: user?.phone ?? '',
      business_name: user?.businessName ?? '',
      business_type: user?.businessType ?? '',
    });
    
    // 4. Redirect to Main System frontend based on user role
    // Use SYSTEM_FRONTEND_URL environment variable (defaults to system port 5173)
    const systemFrontendUrl = process.env.SYSTEM_FRONTEND_URL || 'http://localhost:5173';
    
    // Ensure we're using the system port, not the hub port
    // Parse the URL to ensure correct host and port
    let systemUrl: URL;
    try {
      systemUrl = new URL(systemFrontendUrl);
    } catch {
      // Fallback if URL parsing fails
      systemUrl = new URL('http://localhost:5173');
    }
    
    // Redirect to SSO callback endpoint which handles token verification
    // The callback will then redirect to appropriate dashboard based on role
    const redirectUrl = new URL('/auth/sso', systemUrl);
    redirectUrl.searchParams.set('sso_token', ssoToken);
    
    console.log(`[SSO] Redirecting to Main System SSO callback: ${redirectUrl.toString()}`);
    
    return NextResponse.redirect(redirectUrl.toString());
    
  } catch (error) {
    console.error('[SSO] Error in SSO redirect:', error);
    console.error('[SSO] Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined,
    });
    
    // Return more specific error message
    const errorMessage = error instanceof Error 
      ? encodeURIComponent(`SSO failed: ${error.message}`)
      : 'SSO+authentication+failed';
    
    return NextResponse.redirect(
      new URL(`/error?message=${errorMessage}`, request.url)
    );
  }
}
