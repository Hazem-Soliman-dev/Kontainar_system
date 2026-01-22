/**
 * Diagnostic Script - Check Hub Database Users
 * Checks if users exist in the database and verifies authentication setup
 */

import { prisma } from './lib/db/client.js';
import { hashPassword } from './lib/auth.js';

async function checkDatabaseUsers() {
  try {
    console.log('=== Hub Database Diagnostic ===\n');
    
    // Check total users
    const totalUsers = await prisma.user.count();
    console.log(`📊 Total Users: ${totalUsers}`);
    
    if (totalUsers === 0) {
      console.log('⚠️  No users found in database!');
      console.log('💡 You need to create a user first. Would you like to:');
      console.log('   1. Sign up via the Hub registration page');
      console.log('   2. Run the seed script to create test users\n');
      return;
    }
    
    // List first 5 users
    console.log('\n📋 Sample Users (first 5):');
    const users = await prisma.user.findMany({ take: 5 });
    
    users.forEach((user, i) => {
      console.log(`\n${i + 1}. ${user.fullName}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Phone: ${user.phone}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Created: ${user.createdAt.toISOString()}`);
    });
    
    // Check subscriptions
    const totalSubscriptions = await prisma.subscription.count();
    console.log(`\n📝 Total Subscriptions: ${totalSubscriptions}`);
    
    console.log('\n✅ Database connection successful');
    
  } catch (error) {
    console.error('❌ Database Error:', error);
    console.error('\n💡 Possible issues:');
    console.error('   - MySQL server not running');
    console.error('   - Wrong DATABASE_URL in .env');
    console.error('   - Database "hub_production" does not exist');
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabaseUsers();
