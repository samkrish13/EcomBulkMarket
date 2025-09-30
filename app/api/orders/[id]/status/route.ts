import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/server/prisma'
import { authenticateRequest } from '@/lib/server/auth'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await authenticateRequest(req)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await req.json()
    const { status } = body
    if (!status) return NextResponse.json({ error: 'Missing status' }, { status: 400 })

    const order = await prisma.order.findUnique({ where: { id: params.id } })
    if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    if (auth.role === 'vendor' && order.vendorId !== auth.sub) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    if (auth.role === 'buyer' && order.buyerId !== auth.sub) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const updated = await prisma.order.update({
      where: { id: params.id },
      data: { status },
      include: { items: true }
    })
    return NextResponse.json(updated)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
