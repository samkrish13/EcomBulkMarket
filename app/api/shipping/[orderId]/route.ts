import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/server/prisma'
import { authenticateRequest } from '@/lib/server/auth'

export async function GET(req: NextRequest, { params }: { params: { orderId: string } }) {
  const auth = await authenticateRequest(req)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const order = await prisma.order.findUnique({ where: { id: params.orderId } })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (auth.role === 'vendor' && order.vendorId !== auth.sub) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (auth.role === 'buyer' && order.buyerId !== auth.sub) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const updates = await prisma.shippingUpdate.findMany({ where: { orderId: params.orderId }, orderBy: { timestamp: 'asc' } })
  return NextResponse.json(updates)
}

export async function POST(req: NextRequest, { params }: { params: { orderId: string } }) {
  const auth = await authenticateRequest(req)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const order = await prisma.order.findUnique({ where: { id: params.orderId } })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (auth.role !== 'vendor' && auth.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (auth.role === 'vendor' && order.vendorId !== auth.sub) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await req.json()
    const update = await prisma.shippingUpdate.create({
      data: {
        orderId: params.orderId,
        status: body.status,
        location: body.location,
        description: body.description,
        estimatedDelivery: body.estimatedDelivery ? new Date(body.estimatedDelivery) : undefined
      }
    })
    return NextResponse.json(update)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
