import { NextRequest, NextResponse } from 'next/server'
import { registerUser, signToken } from '@/lib/server/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, name, role } = body
    if (!email || !password || !name || !role) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }
    const user = await registerUser({ email, password, name, role })
    const token = signToken({ sub: user.id, role: user.role, email: user.email })
    return NextResponse.json({ user, token })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
