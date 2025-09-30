import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/server/prisma'
import { authenticateRequest } from '@/lib/server/auth'

export async function GET(req: NextRequest) {
  const auth = await authenticateRequest(req)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const roleFilter = auth.role === 'vendor' ? { vendorId: auth.sub } : auth.role === 'buyer' ? { buyerId: auth.sub } : {}
  const orders = await prisma.order.findMany({
    where: roleFilter,
    include: { items: true },
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(orders)
}

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (auth.role !== 'buyer') return NextResponse.json({ error: 'Only buyers can place orders' }, { status: 403 })
  try {
    const data = await req.json()
    const { vendorId, items, paymentMethod, shippingAddress } = data
    if (!vendorId || !items?.length) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    const totalAmount = items.reduce((sum: number, it: any) => sum + it.quantityKg * it.pricePerKg, 0)

    const order = await prisma.order.create({
      data: {
        vendorId,
        buyerId: auth.sub,
        totalAmount,
        paymentMethod,
        paymentStatus: 'pending',
        shippingAddress,
        items: {
          create: items.map((it: any) => ({
            productId: it.productId,
            productName: it.productName,
            quantityKg: it.quantityKg,
            pricePerKg: it.pricePerKg,
            totalPrice: it.quantityKg * it.pricePerKg
          }))
        }
      },
      include: { items: true }
    })

    return NextResponse.json(order)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
