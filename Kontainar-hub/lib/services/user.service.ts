/**
 * User Service - Prisma-based user management
 * Replaces lib/mock/db.ts with real database operations
 */

import { prisma } from '../db/client';
import type { User, Role } from '@prisma/client';

export type UserRole = 'supplier' | 'trader';

export interface CreateUserInput {
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  businessName: string;
  businessType: string;
}

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  businessName: string;
  businessType: string;
  createdAt: Date;
  updatedAt: Date;
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();
const normalizePhone = (phone: string) => phone.replace(/[^\d+]/g, '');

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role as UserRole,
    businessName: user.businessName,
    businessType: user.businessType,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export const userService = {
  /**
   * Create a new user in the database
   */
  async createUser(data: CreateUserInput): Promise<PublicUser> {
    const user = await prisma.user.create({
      data: {
        email: normalizeEmail(data.email),
        phone: normalizePhone(data.phone),
        passwordHash: data.passwordHash,
        fullName: data.fullName,
        role: data.role as Role,
        businessName: data.businessName,
        businessType: data.businessType,
      },
    });

    return toPublicUser(user);
  },

  /**
   * Get user by email
   */
  async getUserByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email: normalizeEmail(email) },
    });
  },

  /**
   * Get user by phone
   */
  async getUserByPhone(phone: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { phone: normalizePhone(phone) },
    });
  },

  /**
   * Get user by email or phone
   */
  async getUserByEmailOrPhone(identifier: string): Promise<User | null> {
    const user = await this.getUserByEmail(identifier);
    if (user) return user;
    return this.getUserByPhone(identifier);
  },

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  /**
   * Get public user by ID
   */
  async getPublicUserById(id: string): Promise<PublicUser | null> {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    return user ? toPublicUser(user) : null;
  },

  /**
   * Update user role
   */
  async updateUserRole(userId: string, role: UserRole): Promise<PublicUser | null> {
    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: { role: role as Role },
      });
      return toPublicUser(user);
    } catch {
      return null;
    }
  },

  /**
   * List all users (public info only)
   */
  async listUsers(): Promise<PublicUser[]> {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return users.map(toPublicUser);
  },

  /**
   * Check if email exists
   */
  async emailExists(email: string): Promise<boolean> {
    const count = await prisma.user.count({
      where: { email: normalizeEmail(email) },
    });
    return count > 0;
  },

  /**
   * Check if phone exists
   */
  async phoneExists(phone: string): Promise<boolean> {
    const count = await prisma.user.count({
      where: { phone: normalizePhone(phone) },
    });
    return count > 0;
  },
};
