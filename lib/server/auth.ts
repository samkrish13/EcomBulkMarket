import { NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from './prisma'

// Validate required environment variables
if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET environment variable is required in production')
}

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required')
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me-in-production'
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d'

export interface AuthTokenPayload {
  sub: string
  role: string
  email: string
}

export function signToken(payload: AuthTokenPayload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES })
}

export function verifyToken(token: string): AuthTokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthTokenPayload
  } catch {
    return null
  }
}

export async function authenticateRequest(req: NextRequest) {
  const header = req.headers.get('authorization')
  if (!header) return null
  const [, token] = header.split(' ')
  if (!token) return null
  return verifyToken(token)
}

export async function registerUser(data: { email: string; password: string; name: string; role: 'vendor' | 'buyer' }) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } })
  if (existing) throw new Error('Email already registered')
  const passwordHash = await bcrypt.hash(data.password, 10)
  const user = await prisma.user.create({
    data: { email: data.email, passwordHash, name: data.name, role: data.role },
  })
  return user
}

export async function loginUser(email: string, password: string) {
  try {
    // Ensure demo users exist (lazy seed for dev convenience)
    if (process.env.NODE_ENV !== 'production') {
      await ensureDemoUsers()
    }
    
    // Find user with timeout for serverless
    const user = await Promise.race([
      prisma.user.findUnique({ 
        where: { email: email.toLowerCase().trim() },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          passwordHash: true,
          rating: true,
          totalOrders: true,
          createdAt: true,
          updatedAt: true
        }
      }),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database query timeout')), 10000)
      )
    ]) as any
    
    if (!user) {
      throw new Error('Invalid credentials')
    }
    
    // Compare password with timeout
    const isPasswordValid = await Promise.race([
      bcrypt.compare(password, user.passwordHash),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Password comparison timeout')), 5000)
      )
    ]) as boolean
    
    if (!isPasswordValid) {
      throw new Error('Invalid credentials')
    }
    
    const token = signToken({ sub: user.id, role: user.role, email: user.email })
    const { passwordHash, ...safeUser } = user
    return { user: safeUser, token }
  } catch (error: any) {
    console.error('Login user error:', error)
    
    // Re-throw known errors
    if (error.message === 'Invalid credentials' || 
        error.message === 'Database query timeout' ||
        error.message === 'Password comparison timeout') {
      throw error
    }
    
    // Handle Prisma specific errors
    if (error.code === 'P2002') {
      throw new Error('Invalid credentials')
    }
    
    if (error.code?.startsWith('P')) {
      throw new Error('Database error occurred')
    }
    
    throw new Error('Authentication service temporarily unavailable')
  }
}

async function ensureDemoUsers() {
  try {
    const demoEmails = ['vendor@example.com', 'buyer@example.com']
    const existing = await prisma.user.findMany({ 
      where: { email: { in: demoEmails } },
      select: { email: true }
    })
    
    if (existing.length === demoEmails.length) return
    
    const passwordHash = await bcrypt.hash('password', 10)
    const toCreate: Array<{ email: string; name: string; role: 'vendor' | 'buyer' }> = [
      { email: 'vendor@example.com', name: 'Fresh Farms Co.', role: 'vendor' },
      { email: 'buyer@example.com', name: 'Metro Wholesale', role: 'buyer' },
    ]
    
    const existingEmails = new Set(existing.map(u => u.email))
    
    for (const user of toCreate) {
      if (existingEmails.has(user.email)) continue
      
      try {
        await prisma.user.upsert({
          where: { email: user.email },
          update: {},
          create: {
            email: user.email,
            name: user.name,
            role: user.role,
            passwordHash,
            rating: 0,
            totalOrders: 0,
          },
        })
      } catch (e: any) {
        // Log error in development but don't fail
        if (process.env.NODE_ENV === 'development') {
          console.warn(`Failed to create demo user ${user.email}:`, e.message)
        }
      }
    }
  } catch (error: any) {
    // Don't fail the login process if demo user creation fails
    if (process.env.NODE_ENV === 'development') {
      console.warn('Failed to ensure demo users:', error.message)
    }
  }
}
