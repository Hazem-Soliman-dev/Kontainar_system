import { NextResponse } from "next/server";

import { respondWithAuthSuccess } from "@/lib/auth-response";
import { hashPassword } from "@/lib/auth";
import { userService, subscriptionService, type PublicUser } from "@/lib/services";

interface RegisterBody {
  firstName?: unknown;
  lastName?: unknown;
  email?: unknown;
  phone?: unknown;
  password?: unknown;
  confirmPassword?: unknown;
  role?: unknown;
  businessName?: unknown;
  businessType?: unknown;
}

type ValidRegisterBody = {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: "supplier" | "trader";
  businessName: string;
  businessType: string;
};

function validateBody(
  body: RegisterBody
):
  | { success: true; data: ValidRegisterBody }
  | { success: false; error: string } {
  if (typeof body !== "object" || body === null) {
    return { success: false, error: "Invalid request payload." };
  }

  const {
    firstName,
    lastName,
    email,
    phone,
    password,
    confirmPassword,
    role,
    businessName,
    businessType,
  } = body;

  if (
    !isNonEmptyString(firstName) ||
    !isNonEmptyString(lastName) ||
    !isNonEmptyString(email) ||
    !isNonEmptyString(phone) ||
    !isNonEmptyString(password) ||
    !isNonEmptyString(businessName) ||
    !isNonEmptyString(businessType)
  ) {
    return { success: false, error: "All fields are required." };
  }

  if (
    typeof confirmPassword === "string" &&
    confirmPassword.length > 0 &&
    confirmPassword !== password
  ) {
    return {
      success: false,
      error: "Password confirmation does not match.",
    };
  }

  if (typeof role !== "string" || !["supplier", "trader"].includes(role)) {
    return { success: false, error: "Role must be either supplier or trader." };
  }

  const normalizedFirstName = firstName.trim();
  const normalizedLastName = lastName.trim();

  return {
    success: true,
    data: {
      firstName: normalizedFirstName,
      lastName: normalizedLastName,
      fullName: `${normalizedFirstName} ${normalizedLastName}`.replace(
        /\s+/g,
        " "
      ),
      email: email.trim(),
      phone: phone.trim(),
      password,
      role: role as "supplier" | "trader",
      businessName: businessName.trim(),
      businessType: businessType.trim(),
    },
  };
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export async function POST(request: Request) {
  let payload: RegisterBody;

  // Capture client IP for trial tracking
  const forwardedFor = request.headers.get('x-forwarded-for');
  const clientIp = forwardedFor?.split(',')[0]?.trim() || 
                   request.headers.get('x-real-ip') || 
                   '127.0.0.1';
  const userAgent = request.headers.get('user-agent') || undefined;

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

  const { email, phone, password, fullName, role, businessName, businessType } =
    validation.data;

  try {
    // Check if email already exists
    if (await userService.emailExists(email)) {
      return NextResponse.json(
        { message: "A user with this email already exists." },
        { status: 422 }
      );
    }

    // Check if phone already exists
    if (await userService.phoneExists(phone)) {
      return NextResponse.json(
        { message: "A user with this phone number already exists." },
        { status: 422 }
      );
    }

    // Check IP eligibility for trial (but don't block registration)
    const trialEligibility = await subscriptionService.checkTrialEligibility(clientIp, role);

    // Hash password and create user in Hub database
    const passwordHash = hashPassword(password);
    
    const publicUser = await userService.createUser({
      fullName,
      email,
      phone,
      passwordHash,
      role,
      businessName,
      businessType,
    });

    // Start trial only if IP is eligible, otherwise create free subscription without trial
    let subscription;
    if (trialEligibility.eligible) {
      // IP hasn't been used before - start trial with IP tracking
      subscription = await subscriptionService.startTrial(
        publicUser.id, 
        role, 
        clientIp, 
        userAgent
      );
    } else {
      // IP already used for trial - create user but with free plan (no trial)
      subscription = await subscriptionService.getUserSubscription(publicUser.id);
    }

    // Convert dates to strings for auth response
    const authUser: PublicUser = {
      ...publicUser,
      createdAt: publicUser.createdAt,
      updatedAt: publicUser.updatedAt,
    };

    return respondWithAuthSuccess(authUser, { status: 201 }, { subscription });
  } catch (error) {
    console.error("[Auth] Registration error:", error);
    
    // Handle Prisma unique constraint errors
    if (error instanceof Error && error.message.includes("Unique constraint")) {
      return NextResponse.json(
        { message: "A user with this email or phone already exists." },
        { status: 422 }
      );
    }
    
    return NextResponse.json(
      { message: "Unable to create account. Please try again." },
      { status: 500 }
    );
  }
}
