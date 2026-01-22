/**
 * Subscription Service - Prisma-based subscription management
 * Replaces lib/mock/subscriptions.ts with real database operations
 */

import { prisma } from '../db/client';
import type { Subscription, Plan, Status } from '@prisma/client';

type TrialStatus = 'pending' | 'active' | 'expired';

export type SubscriptionPlanId = 'free' | 'supplier' | 'trader';
export type SubscriptionStatus = 'trial' | 'active' | 'expired' | 'canceled';

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  name: string;
  pricePerMonth: number;
  description: string;
  features: string[];
  bestFor: string;
  trialDays?: number;
}

export interface SubscriptionSnapshot {
  userId: string;
  planId: SubscriptionPlanId;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  isTrialActive: boolean;
  trialEndsAt: string | null;
  trialSecondsRemaining: number;
  activatedAt: string | null;
  trialStatus: TrialStatus;
}

interface AccessResult {
  allowed: boolean;
  reason?: 'not-subscribed' | 'plan-mismatch' | 'trial-expired';
  subscription: SubscriptionSnapshot | null;
  requiredPlan: SubscriptionPlanId;
}

// Static plan definitions
const plans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free Preview',
    pricePerMonth: 0,
    description: 'Browse public marketplace teasers and evaluate TajirJomla Hub before subscribing.',
    bestFor: 'Exploring the platform',
    features: [
      'Access to public landing pages',
      'Featured categories preview',
      'Featured stores carousel',
      'Best sellers teaser data',
    ],
  },
  {
    id: 'supplier',
    name: 'Supplier Plan',
    pricePerMonth: 99,
    description: 'Operational workspace for suppliers to manage catalogs, orders, and analytics.',
    bestFor: 'Supplier teams coordinating fulfillment',
    trialDays: 1,
    features: [
      'Supplier dashboard & analytics',
      'Product catalog management (CRUD)',
      'Order pipeline with status updates',
      'Real-time order notifications',
      'Access to trader inquiries',
    ],
  },
  {
    id: 'trader',
    name: 'Trader Plan',
    pricePerMonth: 79,
    description: 'End-to-end workspace for traders managing sourcing, stores, and inventory.',
    bestFor: 'Trading teams consolidating suppliers',
    trialDays: 1,
    features: [
      'Trader dashboard & analytics',
      'Multi-store management',
      'Inventory sync across suppliers',
      'Order tracking & team collaboration',
      'Supplier performance insights',
    ],
  },
];

const plansById = new Map(plans.map((plan) => [plan.id, plan]));

function toSnapshot(record: Subscription | null, userId: string): SubscriptionSnapshot {
  // Default to free plan if no subscription
  if (!record) {
    const freePlan = plansById.get('free')!;
    return {
      userId,
      planId: 'free',
      plan: freePlan,
      status: 'active',
      isTrialActive: false,
      trialEndsAt: null,
      trialSecondsRemaining: 0,
      activatedAt: null,
      trialStatus: 'pending',
    };
  }

  const plan = plansById.get(record.plan as SubscriptionPlanId)!;
  const now = Date.now();

  let trialStatus: TrialStatus = 'pending';
  let trialSecondsRemaining = 0;
  let isTrialActive = false;
  let trialEndsAt: string | null = null;

  if (record.status === 'trial' && record.trialEndsAt) {
    const diff = Math.max(record.trialEndsAt.getTime() - now, 0);
    trialSecondsRemaining = Math.floor(diff / 1000);
    isTrialActive = diff > 0;
    trialEndsAt = record.trialEndsAt.toISOString();
    trialStatus = diff > 0 ? 'active' : 'expired';
  } else if (record.status === 'expired' && record.trialEndsAt) {
    trialEndsAt = record.trialEndsAt.toISOString();
    trialStatus = 'expired';
  } else {
    trialStatus = record.status === 'active' ? 'expired' : 'pending';
  }

  return {
    userId: record.userId,
    planId: record.plan as SubscriptionPlanId,
    plan,
    status: record.status as SubscriptionStatus,
    isTrialActive,
    trialEndsAt,
    trialSecondsRemaining,
    activatedAt: record.activatedAt?.toISOString() ?? null,
    trialStatus,
  };
}

export const subscriptionService = {
  /**
   * List all available plans
   */
  listPlans(): SubscriptionPlan[] {
    return plans;
  },

  /**
   * Get a specific plan by ID
   */
  getPlan(planId: SubscriptionPlanId): SubscriptionPlan {
    const plan = plansById.get(planId);
    if (!plan) {
      throw new Error(`Unknown subscription plan: ${planId}`);
    }
    return plan;
  },

  /**
   * Get user's subscription from database
   */
  async getUserSubscription(userId: string): Promise<SubscriptionSnapshot> {
    const record = await prisma.subscription.findUnique({
      where: { userId },
    });

    // Auto-expire trial if needed
    if (record?.status === 'trial' && record.trialEndsAt) {
      if (Date.now() >= record.trialEndsAt.getTime()) {
        await prisma.subscription.update({
          where: { id: record.id },
          data: { status: 'expired' },
        });
        record.status = 'expired' as Status;
      }
    }

    return toSnapshot(record, userId);
  },

  /**
   * Check if an IP address is eligible for a trial
   * Returns true if the IP has not been used for this plan before
   */
  async checkTrialEligibility(ipAddress: string, planId: SubscriptionPlanId): Promise<{
    eligible: boolean;
    reason?: 'ip-used' | 'user-had-trial';
    usedAt?: string;
  }> {
    // Check if this IP has been used for this plan before
    const existingIpTrial = await prisma.ipTrialHistory.findUnique({
      where: {
        ipAddress_plan: {
          ipAddress,
          plan: planId as Plan,
        },
      },
    });

    if (existingIpTrial) {
      return {
        eligible: false,
        reason: 'ip-used',
        usedAt: existingIpTrial.createdAt.toISOString(),
      };
    }

    return { eligible: true };
  },

  /**
   * Start a trial for a user with IP tracking
   */
  async startTrial(
    userId: string, 
    planId: SubscriptionPlanId,
    ipAddress?: string,
    userAgent?: string
  ): Promise<SubscriptionSnapshot> {
    const plan = this.getPlan(planId);

    if (!plan.trialDays) {
      throw new Error('Selected plan does not support trials.');
    }

    // Check IP eligibility if provided
    if (ipAddress) {
      const eligibility = await this.checkTrialEligibility(ipAddress, planId);
      if (!eligibility.eligible) {
        throw new Error(`IP address has already been used for a ${planId} plan trial. Each IP can only use a free trial once.`);
      }
    }

    // Check if user already had a trial for this plan
    const existingSubscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (existingSubscription?.trialStartedAt && existingSubscription.plan === planId) {
      throw new Error('You have already used a trial for this plan.');
    }

    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + plan.trialDays * 24 * 60 * 60 * 1000);

    // Create subscription and record IP trial history in a transaction
    const record = await prisma.$transaction(async (tx) => {
      // Create/update subscription
      const subscription = await tx.subscription.upsert({
        where: { userId },
        create: {
          userId,
          plan: planId as Plan,
          status: 'trial' as Status,
          trialStartedAt: now,
          trialEndsAt,
          trialIpAddress: ipAddress,
        },
        update: {
          plan: planId as Plan,
          status: 'trial' as Status,
          trialStartedAt: now,
          trialEndsAt,
          trialIpAddress: ipAddress,
        },
      });

      // Record IP usage if provided
      if (ipAddress) {
        await tx.ipTrialHistory.create({
          data: {
            ipAddress,
            plan: planId as Plan,
            userId,
            userAgent,
          },
        });
      }

      return subscription;
    });

    return toSnapshot(record, userId);
  },

  /**
   * Activate a subscription (paid)
   */
  async activateSubscription(userId: string, planId: SubscriptionPlanId): Promise<SubscriptionSnapshot> {
    this.getPlan(planId); // Validate plan exists
    const now = new Date();

    const record = await prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        plan: planId as Plan,
        status: 'active' as Status,
        activatedAt: now,
      },
      update: {
        plan: planId as Plan,
        status: 'active' as Status,
        activatedAt: now,
        canceledAt: null,
      },
    });

    return toSnapshot(record, userId);
  },

  /**
   * Cancel a subscription
   */
  async cancelSubscription(userId: string): Promise<SubscriptionSnapshot> {
    const now = new Date();

    const existing = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!existing) {
      // Create a cancelled free subscription
      const record = await prisma.subscription.create({
        data: {
          userId,
          plan: 'free' as Plan,
          status: 'canceled' as Status,
          canceledAt: now,
        },
      });
      return toSnapshot(record, userId);
    }

    const record = await prisma.subscription.update({
      where: { userId },
      data: {
        plan: 'free' as Plan,
        status: 'canceled' as Status,
        canceledAt: now,
      },
    });

    return toSnapshot(record, userId);
  },

  /**
   * Check if user has access to a required plan
   */
  async ensureAccess(userId: string, requiredPlan: SubscriptionPlanId): Promise<AccessResult> {
    const subscription = await this.getUserSubscription(userId);

    if (subscription.planId === requiredPlan) {
      if (subscription.status === 'trial' && !subscription.isTrialActive) {
        return {
          allowed: false,
          reason: 'trial-expired',
          requiredPlan,
          subscription,
        };
      }

      if (subscription.status === 'active' || subscription.isTrialActive) {
        return {
          allowed: true,
          requiredPlan,
          subscription,
        };
      }
    }

    if (requiredPlan === 'free') {
      return {
        allowed: true,
        requiredPlan,
        subscription,
      };
    }

    return {
      allowed: false,
      reason:
        subscription.planId === 'free' || subscription.status === 'canceled'
          ? 'not-subscribed'
          : 'plan-mismatch',
      requiredPlan,
      subscription,
    };
  },
};
