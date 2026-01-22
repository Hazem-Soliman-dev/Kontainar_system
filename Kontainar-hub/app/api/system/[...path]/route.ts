import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const SYSTEM_API_URL = process.env.MAIN_SYSTEM_URL || 'http://localhost:8000';
const SYSTEM_TOKEN_COOKIE = 'system_auth_token';

/**
 * API Proxy Route
 * 
 * Forwards requests to the Laravel backend with authentication
 * Example: /api/system/v1/supplier/products -> http://localhost:8000/api/v1/supplier/products
 */

async function handleRequest(request: NextRequest, params: { path: string[] }) {
  const path = params.path.join('/');
  const url = new URL(request.url);
  const queryString = url.search;
  
  // Get system token from cookie
  const cookieStore = await cookies();
  const token = cookieStore.get(SYSTEM_TOKEN_COOKIE)?.value;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Build target URL
  const targetUrl = `${SYSTEM_API_URL}/api/${path}${queryString}`;
  
  try {
    let body: string | undefined;
    
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      try {
        body = await request.text();
      } catch {
        // No body
      }
    }
    
    const response = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
    });
    
    const data = await response.json();
    
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('[API Proxy] Request failed:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Backend request failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const resolvedParams = await params;
  return handleRequest(request, resolvedParams);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const resolvedParams = await params;
  return handleRequest(request, resolvedParams);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const resolvedParams = await params;
  return handleRequest(request, resolvedParams);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const resolvedParams = await params;
  return handleRequest(request, resolvedParams);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const resolvedParams = await params;
  return handleRequest(request, resolvedParams);
}
