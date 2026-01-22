import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { AUTH_COOKIE, verifyAuthToken } from "./lib/auth-token";

/**
 * Middleware for the Hub application
 * 
 * Note: Subscription validation has been moved to API routes since:
 * 1. Prisma cannot run in Edge runtime (Next.js middleware)
 * 2. All dashboard routes now redirect to Main System via SSO
 * 3. Subscription is validated in SSO redirect endpoint
 */
export async function middleware(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE)?.value;

  if (!token) {
    return NextResponse.next();
  }

  try {
    // Just verify the token is valid
    await verifyAuthToken(token);
    return NextResponse.next();
  } catch {
    // Invalid token - let the request continue, API routes will handle auth
    return NextResponse.next();
  }
}

export const config = {
  // Currently no routes need middleware protection
  // All subscription checks happen in API routes
  matcher: [],
};
