import { PrismaClient } from '@prisma/client'

// Prevent multiple instances of Prisma Client in dev (Next.js hot reload)
const globalForPrisma = global as unknown as { prisma?: PrismaClient }

// Configure Prisma client for serverless environments
const createPrismaClient = () => {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  })
}

export const prisma = globalForPrisma.prisma || createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

// Graceful shutdown for serverless
process.on('beforeExit', async () => {
  await prisma.$disconnect()
})
