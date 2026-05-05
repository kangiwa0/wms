// prisma/seed.ts
import "dotenv/config"
import { prisma } from "../lib/prisma"
import bcrypt from "bcryptjs"

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10)

  const users = [
    { name: "Alice Employee", email: "alice@company.com", role: "EMPLOYEE" as const, department: "Engineering" },
    { name: "Bob Manager",    email: "bob@company.com",   role: "MANAGER"  as const, department: "Engineering" },
    { name: "Carol Finance",  email: "carol@company.com", role: "FINANCE"  as const, department: "Finance" },
    { name: "Dave Admin",     email: "dave@company.com",  role: "ADMIN"    as const, department: "IT" },
  ]

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: { ...user, password: hashedPassword },
    })
  }

  console.log("✅ Seed complete — 4 users created")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
