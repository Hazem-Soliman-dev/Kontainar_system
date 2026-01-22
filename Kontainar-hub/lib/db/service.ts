import { prisma } from './client';
import type { User, Subscription, Role, Plan, Status } from '@prisma/client';

export type PublicUser = Omit<User, 'passwordHash'>;

export interface CreateUserInput {
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: Role;
  businessName: string;
  businessType: string;
}

/**
 * Database service layer - replaces mock/db.ts with real Prisma queries
 */
export const userDb = {
  async createUser(data: CreateUserInput): Promise<PublicUser> {
    const user = await prisma.user.create({
      data: {
        email: normalizeEmail(data.email),
        phone: normalizePhone(data.phone),
        passwordHash: data.passwordHash,
        fullName: data.fullName,
        role: data.role,
        businessName: data.businessName,
        businessType: data.businessType,
      },
    });
    return toPublicUser(user);
  },

  async getUserByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email: normalizeEmail(email) },
    });
  },

  async getUserByPhone(phone: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { phone: normalizePhone(phone) },
    });
  },

  async getUserByEmailOrPhone(identifier: string): Promise<User | null> {
    const byEmail = await this.getUserByEmail(identifier);
    if (byEmail) return byEmail;
    return this.getUserByPhone(identifier);
  },

  async getUserById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  async updateUserRole(userId: string, role: Role): Promise<PublicUser | null> {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
    });
    return toPublicUser(user);
  },

  async listUsers(): Promise<PublicUser[]> {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return users.map(toPublicUser);
  },
};

/**
 * Subscription database service
 */
export const subscriptionDb = {
  async getUserSubscription(userId: string): Promise<Subscription | null> {
    return prisma.subscription.findUnique({
      where: { userId },
    });
  },

  async createSubscription(data: {
    userId: string;
    plan: Plan;
    status: Status;
    trialEndsAt?: Date;
    trialIpAddress?: string;
  }): Promise<Subscription> {
    return prisma.subscription.create({
      data: {
        userId: data.userId,
        plan: data.plan,
        status: data.status,
        trialStartedAt: data.status === 'trial' ? new Date() : undefined,
        trialEndsAt: data.trialEndsAt,
        trialIpAddress: data.trialIpAddress,
      },
    });
  },

  async updateSubscriptionStatus(
    userId: string,
    status: Status
  ): Promise<Subscription> {
    return prisma.subscription.update({
      where: { userId },
      data: {
        status,
        ...(status === 'active' && { activatedAt: new Date() }),
        ...(status === 'canceled' && { canceledAt: new Date() }),
      },
    });
  },
};

// Helper functions
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

function toPublicUser(user: User): PublicUser {
  const { passwordHash, ...publicFields } = user;
  void passwordHash;
  return publicFields;
}
