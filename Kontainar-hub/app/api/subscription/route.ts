import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { AUTH_COOKIE, verifyAuthToken } from "@/lib/auth";
import {
  subscriptionService,
  userService,
  type SubscriptionPlanId,
  type UserRole,
} from "@/lib/services";

const DEMO_USER_ID = "demo-user";

type SubscriptionAction = "startTrial" | "activate" | "cancel";

interface SubscriptionRequestBody {
  planId?: unknown;
  action?: unknown;
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value ?? null;

  const { userId } = await resolveUserContext(token);
  const subscription = await subscriptionService.getUserSubscription(userId);

  return NextResponse.json({
    subscription,
    plans: subscriptionService.listPlans(),
    isAuthenticated: Boolean(token),
  });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value ?? null;
  const { userId } = await resolveUserContext(token);

  // Capture client IP for trial tracking
  const forwardedFor = request.headers.get('x-forwarded-for');
  const clientIp = forwardedFor?.split(',')[0]?.trim() || 
                   request.headers.get('x-real-ip') || 
                   '127.0.0.1';
  const userAgent = request.headers.get('user-agent') || undefined;

  let payload: SubscriptionRequestBody;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid request body." },
      { status: 400 }
    );
  }

  const validation = validateRequestPayload(payload);

  if (!validation.success) {
    return NextResponse.json({ message: validation.error }, { status: 400 });
  }

  const requestData = validation.data;

  try {
    let subscription = await subscriptionService.getUserSubscription(userId);

    if (requestData.action === "startTrial") {
      // Pass IP and user agent for trial tracking
      subscription = await subscriptionService.startTrial(
        userId, 
        requestData.planId,
        clientIp,
        userAgent
      );
      // Update user role to match plan when starting trial
      await updateUserRoleForPlan(userId, requestData.planId);
    } else if (requestData.action === "activate") {
      subscription = await subscriptionService.activateSubscription(userId, requestData.planId);
      // Update user role to match plan when activating
      await updateUserRoleForPlan(userId, requestData.planId);
    } else if (requestData.action === "cancel") {
      subscription = await subscriptionService.cancelSubscription(userId);
    }

    return NextResponse.json({ subscription });
  } catch (error) {
    console.error("Subscription action failed", error);
    const message =
      error instanceof Error ? error.message : "Unable to update subscription.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

async function resolveUserContext(token: string | null) {
  if (!token) {
    return { userId: DEMO_USER_ID, authenticated: false };
  }

  try {
    const payload = await verifyAuthToken(token);
    return { userId: payload.sub, authenticated: true };
  } catch (error) {
    console.warn("Failed to verify auth token, using demo user.", error);
    return { userId: DEMO_USER_ID, authenticated: false };
  }
}

type ValidSubscriptionPayload =
  | {
      action: "startTrial" | "activate";
      planId: SubscriptionPlanId;
    }
  | {
      action: "cancel";
      planId?: undefined;
    };

function validateRequestPayload(
  body: SubscriptionRequestBody
):
  | { success: true; data: ValidSubscriptionPayload }
  | { success: false; error: string } {
  if (typeof body !== "object" || body === null) {
    return { success: false, error: "Invalid request payload." };
  }

  const { planId, action } = body;

  if (action !== "startTrial" && action !== "activate" && action !== "cancel") {
    return { success: false, error: "Unsupported subscription action." };
  }

  if (action === "cancel") {
    return {
      success: true,
      data: {
        action: "cancel",
      },
    };
  }

  if (typeof planId !== "string" || !isValidPlanId(planId)) {
    return { success: false, error: "Invalid plan selected." };
  }

  if (planId === "free") {
    return { success: false, error: "Free plan does not support this action." };
  }

  return {
    success: true,
    data: {
      planId,
      action,
    },
  };
}

function isValidPlanId(candidate: string): candidate is SubscriptionPlanId {
  return (
    candidate === "free" || candidate === "supplier" || candidate === "trader"
  );
}

/**
 * Updates user role to match their subscription plan
 * Maps planId directly to role: trader plan → trader role, supplier plan → supplier role
 */
async function updateUserRoleForPlan(
  userId: string,
  planId: SubscriptionPlanId
): Promise<void> {
  // Free plan doesn't change role
  if (planId === "free") {
    return;
  }

  // Plan ID maps directly to role
  const newRole: UserRole = planId as UserRole;
  
  await userService.updateUserRole(userId, newRole);
}
