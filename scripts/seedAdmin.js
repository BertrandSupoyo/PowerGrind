import { PrismaClient } from '../prisma/app/generated/prisma-client/index.js';
import crypto from 'crypto';

const prisma = new PrismaClient();

async function seedAdminUsers() {
  try {
    console.log('🌱 Seeding admin users...');
    
    // Default admin users
    const adminUsers = [
      {
        username: 'admin',
        password: process.env.SEED_ADMIN_PASSWORD,
        name: 'Administrator',
        role: 'admin'
      },
      {
        username: 'superadmin',
        password: process.env.SEED_SUPERADMIN_PASSWORD,
        name: 'Super Administrator',
        role: 'superadmin'
      },
      {
        username: 'bertrand',
        password: process.env.SEED_SECOND_SUPERADMIN_PASSWORD,
        name: 'Bertrand',
        role: 'superadmin'
      }
    ];
    
    const passwords = adminUsers.map(user => user.password);
    if (passwords.some(value => !value?.trim()) || new Set(passwords).size !== passwords.length) {
      throw new Error('Set three distinct seed passwords in the environment before seeding.');
    }

    for (const userData of adminUsers) {
      try {
        // Hash password
        const passwordHash = crypto.createHash('sha256').update(userData.password).digest('hex');
        
        // Check if user exists
        const existingUser = await prisma.adminUser.findUnique({
          where: { username: userData.username }
        });
        
        if (existingUser) {
          console.log(`⚠️  User ${userData.username} already exists, skipping...`);
          continue;
        }
        
        // Create user
        const user = await prisma.adminUser.create({
          data: {
            username: userData.username,
            password_hash: passwordHash,
            name: userData.name,
            role: userData.role
          }
        });
        
        console.log(`✅ Created admin user: ${user.username}`);
      } catch (error) {
        process.exitCode = 1;
        console.error(`❌ Error creating user ${userData.username}:`, error);
      }
    }
    
    console.log('✅ Admin seeding completed!');
    
    // List all admin users
    const allUsers = await prisma.adminUser.findMany({
      select: {
        id: true,
        username: true,
        role: true,
        created_at: true
      }
    });
    
    console.log('\n📋 All admin users:');
    allUsers.forEach(user => {
      console.log(`- ${user.username} (${user.role}) - Created: ${user.created_at}`);
    });
    
  } catch (error) {
    process.exitCode = 1;
    console.error('❌ Seeding failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedAdminUsers(); 