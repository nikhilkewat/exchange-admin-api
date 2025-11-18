import { PrismaClient } from '@prisma/client';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

async function setupRequiredPages() {
  const requiredPages = [
    'page-management',
    'role-permissions',
    'role-management',
    'user-management',
  ];

  console.log('🔍 Checking for required pages in database...');

  for (const pageName of requiredPages) {
    const existingPage = await prisma.pagemaster.findFirst({
      where: { pagename: pageName },
    });

    if (!existingPage) {
      console.log(`📝 Creating page: ${pageName}`);
      await prisma.pagemaster.create({
        data: {
          id: crypto.randomUUID(),
          pagename: pageName,
          parentid: null,
        },
      });
      console.log(`✅ Created page: ${pageName}`);
    } else {
      console.log(`✅ Page already exists: ${pageName}`);
    }
  }

  console.log('🎉 All required pages are now available in the database!');
}

async function main() {
  try {
    await setupRequiredPages();
  } catch (error) {
    console.error('❌ Error setting up required pages:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
