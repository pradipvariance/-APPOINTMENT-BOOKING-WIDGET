import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import "dotenv/config";

// Create pg connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Create Prisma adapter
const adapter = new PrismaPg(pool);

// ✅ Prisma 7 REQUIRED configuration
const prisma = new PrismaClient({
  adapter,
  log: ["query", "warn", "error"],
});

export default prisma;
