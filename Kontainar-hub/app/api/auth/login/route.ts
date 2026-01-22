import { NextResponse } from "next/server";

import { respondWithAuthSuccess } from "@/lib/auth-response";
import { verifyPassword } from "@/lib/auth";
import { userService, subscriptionService, type PublicUser } from "@/lib/services";

interface LoginBody {
  email?: unknown;
  phone?: unknown;
  identifier?: unknown;
  password?: unknown;
}

type ValidLoginBody = {
  identifier: string;
  password: string;
};

export async function POST(request: Request) {
  let payload: LoginBody;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Unable to parse request body." },
      { status: 400 }
    );
  }

  const validation = validateBody(payload);

  if (!validation.success) {
    return NextResponse.json({ message: validation.error }, { status: 400 });
  }

  const { identifier, password } = validation.data;

  try {
    // Find user by email or phone in Hub database
    const user = await userService.getUserByEmailOrPhone(identifier);

    if (!user) {
      return NextResponse.json(
        { message: "Invalid credentials." },
        { status: 401 }
      );
    }

    // Verify password
    if (!verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { message: "Invalid credentials." },
        { status: 401 }
      );
    }

    // Get subscription status
    const subscription = await subscriptionService.getUserSubscription(user.id);

    // Create public user object (without password hash)
    const publicUser: PublicUser = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role as "supplier" | "trader",
      businessName: user.businessName,
      businessType: user.businessType,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return respondWithAuthSuccess(publicUser, { status: 200 }, { subscription });
  } catch (error) {
    console.error("[Auth] Login error:", error);
    return NextResponse.json(
      { message: "Unable to authenticate. Please try again." },
      { status: 500 }
    );
  }
}

function validateBody(
  body: LoginBody
): { success: true; data: ValidLoginBody } | { success: false; error: string } {
  if (typeof body !== "object" || body === null) {
    return { success: false, error: "Invalid request payload." };
  }

  // Accept email, phone, or identifier field
  const identifierCandidate =
    typeof body.email === "string" && body.email.trim()
      ? body.email.trim()
      : typeof body.phone === "string" && body.phone.trim()
      ? body.phone.trim()
      : typeof body.identifier === "string" && body.identifier.trim()
      ? body.identifier.trim()
      : "";

  if (!identifierCandidate) {
    return {
      success: false,
      error: "Email or phone number is required.",
    };
  }

  if (typeof body.password !== "string" || body.password.length === 0) {
    return { success: false, error: "Password is required." };
  }

  return {
    success: true,
    data: {
      identifier: identifierCandidate,
      password: body.password,
    },
  };
}
