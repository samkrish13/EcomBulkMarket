import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/server/prisma'
import { authenticateRequest } from '@/lib/server/auth'

export async function GET() {
  const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json(products)
}

export async function POST(req: NextRequest) {
  const auth = await authenticateRequest(req)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (auth.role !== 'vendor' && auth.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const data = await req.json()
    const product = await prisma.product.create({
      data: {
        vendorId: auth.sub,
        name: data.name,
        category: data.category,
        description: data.description,
        pricePerKg: data.pricePerKg,
        minimumOrderKg: data.minimumOrderKg,
        availableQuantityKg: data.availableQuantityKg,
        unit: data.unit,
        freshness: data.freshness,
        grade: data.grade,
        images: data.images || [],
        harvestDate: data.harvestDate ? new Date(data.harvestDate) : undefined,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
        location: data.location,
      },
    })
    return NextResponse.json(product)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
