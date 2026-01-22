/**
 * Prisma Seed Script for Kontainar Hub
 * Creates demo users that match the System's UserSeeder hub_user_id values
 */

// Explicitly load .env to ensure AUTH_SALT is available
require('dotenv').config();

const { PrismaClient } = require('@prisma/client');
const { createHmac } = require('crypto');

const prisma = new PrismaClient();

// Password hashing function (matches lib/auth.ts)
// Use the same AUTH_SALT as defined in .env: kontainar-salt-16ch
const passwordSalt = 'kontainar-salt-16ch';
function hashPassword(password) {
  return createHmac('sha256', passwordSalt).update(password).digest('hex');
}

// Demo user IDs - MUST match the System's UserSeeder constants
const DEMO_TRADER_HUB_ID_1 = 'hub-trader-001';
const DEMO_TRADER_HUB_ID_2 = 'hub-trader-002';
const DEMO_SUPPLIER_HUB_ID = 'hub-supplier-001';

async function main() {
  console.log('🌱 Seeding Hub database...');

  // Create demo users
  const users = [
    {
      id: DEMO_TRADER_HUB_ID_1,
      email: 'trader.demo@tajirjomlahub.com',
      passwordHash: hashPassword('Trader#2025'),
      fullName: 'Demo Trader 1',
      phone: '+966500000001',
      role: 'trader',
      businessName: 'Demo Trading Co',
      businessType: 'retail',
    },
    {
      id: DEMO_TRADER_HUB_ID_2,
      email: 'trader2.demo@tajirjomlahub.com',
      passwordHash: hashPassword('Trader#2025'),
      fullName: 'Demo Trader 2',
      phone: '+966500000002',
      role: 'trader',
      businessName: 'Second Trading Co',
      businessType: 'retail',
    },
    {
      id: DEMO_SUPPLIER_HUB_ID,
      email: 'supplier.demo@tajirjomlahub.com',
      passwordHash: hashPassword('Supplier#2025'),
      fullName: 'Demo Supplier',
      phone: '+966500000003',
      role: 'supplier',
      businessName: 'Demo Supply Corp',
      businessType: 'wholesale',
    },
  ];

  for (const userData of users) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: userData,
      create: userData,
    });

    console.log(`✅ User created/updated: ${user.email} (ID: ${user.id})`);

    // Create subscription for each user
    const planMap = {
      trader: 'trader',
      supplier: 'supplier',
    };

    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 1); // 1 day trial

    await prisma.subscription.upsert({
      where: { userId: user.id },
      update: {
        plan: planMap[user.role],
        status: 'trial',
        trialStartedAt: new Date(),
        trialEndsAt: trialEndsAt,
      },
      create: {
        userId: user.id,
        plan: planMap[user.role],
        status: 'trial',
        trialStartedAt: new Date(),
        trialEndsAt: trialEndsAt,
      },
    });

    console.log(`✅ Subscription created for: ${user.email}`);
  }

  console.log('🎉 Hub database seeded successfully!');
  console.log('\n📋 Demo Credentials:');
  console.log('   Trader 1: trader.demo@tajirjomlahub.com / Trader#2025');
  console.log('   Trader 2: trader2.demo@tajirjomlahub.com / Trader#2025');
  console.log('   Supplier: supplier.demo@tajirjomlahub.com / Supplier#2025');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
