import { NextRequest, NextResponse } from 'next/server';
import { subscriptionService } from '@/lib/services';

/**
 * Subscription Status API
 * 
 * Provides subscription validation for sub-stores
 * Endpoint: GET /api/subscription/[userId]/status
 * 
 * Returns: { active: boolean, plan: string, status: string, expiresAt: string | null }
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    // Verify API key from sub-store
    const apiKey = request.headers.get('Authorization')?.replace('Bearer ', '');
    const expectedApiKey = process.env.SUBSTORE_API_KEY;
    
    if (!expectedApiKey) {
      console.error('[Subscription API] SUBSTORE_API_KEY not configured');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }
    
    if (apiKey !== expectedApiKey) {
      console.warn('[Subscription API] Invalid API key attempt');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const { userId } = await params;
    
    // Get subscription from Hub database (using Prisma)
    const subscription = await subscriptionService.getUserSubscription(userId);
    
    const isActive = 
      subscription.status === 'active' || 
      (subscription.status === 'trial' && subscription.isTrialActive);
    
    return NextResponse.json({
      active: isActive,
      plan: subscription.planId,
      status: subscription.status,
      expiresAt: subscription.trialEndsAt || null
    });
    
  } catch (error) {
    console.error('[Subscription API] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscription status' },
      { status: 500 }
    );
  }
}
