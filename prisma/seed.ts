


import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 1️⃣ Create tenants
  const tenants = [
    { slug: "acme", name: "Acme Inc", plan: "FREE" },
    { slug: "globex", name: "Globex Corp", plan: "FREE" },
  ];

  const createdTenants = [];

  for (const tenant of tenants) {
    let existing = await prisma.tenant.findUnique({
      where: { slug: tenant.slug },
    });

    if (!existing) {
      existing = await prisma.tenant.create({
        data: {
          slug: tenant.slug,
          name: tenant.name,
          plan: tenant.plan,
        },
      });
      console.log(`✅ Tenant created: ${tenant.name}`);
    } else {
      console.log(`ℹ Tenant already exists: ${tenant.name}`);
    }

    createdTenants.push(existing);

    // create admin
    const adminEmail = `admin@${tenant.slug}.test`;
    const adminExists = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!adminExists) {
      await prisma.user.create({
        data: {
          email: adminEmail,
          password: await bcrypt.hash("password", 10),
          role: "ADMIN",
          tenantId: existing.id,
        },
      });
      console.log(`✅ Admin created: ${adminEmail}`);
    }

    // create member
    const memberEmail = `user@${tenant.slug}.test`;
    const memberExists = await prisma.user.findUnique({ where: { email: memberEmail } });
    if (!memberExists) {
      await prisma.user.create({
        data: {
          email: memberEmail,
          password: await bcrypt.hash("password", 10),
          role: "MEMBER",
          tenantId: existing.id,
        },
      });
      console.log(`✅ Member created: ${memberEmail}`);
    }
  }

  // 2️⃣ Create default user assigned to the first tenant
  const defaultUserEmail = "mansi@123";
  const defaultUserExists = await prisma.user.findUnique({ where: { email: defaultUserEmail } });

  if (!defaultUserExists && createdTenants.length > 0) {
    await prisma.user.create({
      data: {
        email: defaultUserEmail,
        password: await bcrypt.hash("123456", 10),
        role: "ADMIN",
        tenantId: createdTenants[0].id, // assign to first tenant
      },
    });
    console.log(`✅ Default user created: ${defaultUserEmail}`);
  } else if (defaultUserExists) {
    console.log(`ℹ Default user already exists: ${defaultUserEmail}`);
  }
}

main()
  .then(async () => {
    console.log("🎉 Seed data created successfully");
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seed failed", e);
    await prisma.$disconnect();
    process.exit(1);
  });










