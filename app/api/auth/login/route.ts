import { NextRequest, NextResponse } from 'next/server'
import { loginUser } from '@/lib/server/auth'

// Enable CORS headers for the response
function addCorsHeaders(response: NextResponse) {
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  return response
}

export async function OPTIONS() {
  return addCorsHeaders(new NextResponse(null, { status: 200 }))
}

export async function POST(req: NextRequest) {
  try {
    // Validate content type
    const contentType = req.headers.get('content-type')
    if (!contentType?.includes('application/json')) {
      const response = NextResponse.json(
        { error: 'Content-Type must be application/json' }, 
        { status: 400 }
      )
      return addCorsHeaders(response)
    }

    let body
    try {
      body = await req.json()
    } catch {
      const response = NextResponse.json(
        { error: 'Invalid JSON in request body' }, 
        { status: 400 }
      )
      return addCorsHeaders(response)
    }

    const { email, password } = body
    
    // Validate required fields
    if (!email || !password) {
      const response = NextResponse.json(
        { error: 'Email and password are required' }, 
        { status: 400 }
      )
      return addCorsHeaders(response)
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      const response = NextResponse.json(
        { error: 'Invalid email format' }, 
        { status: 400 }
      )
      return addCorsHeaders(response)
    }

    const { user, token } = await loginUser(email, password)
    const response = NextResponse.json({ user, token })
    return addCorsHeaders(response)
  } catch (e: any) {
    console.error('Login error:', e)
    
    if (e?.message === 'Invalid credentials') {
      const response = NextResponse.json(
        { error: 'Invalid email or password' }, 
        { status: 401 }
      )
      return addCorsHeaders(response)
    }
    
    // Handle database connection errors
    if (e?.message?.includes('database') || e?.message?.includes('connection')) {
      const response = NextResponse.json(
        { error: 'Database connection error. Please try again later.' }, 
        { status: 503 }
      )
      return addCorsHeaders(response)
    }
    
    const response = NextResponse.json(
      { error: process.env.NODE_ENV === 'development' ? e?.message : 'Login failed' }, 
      { status: 500 }
    )
    return addCorsHeaders(response)
  }
}
