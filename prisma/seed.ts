import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('password', 10)

  // Create sample users
  const vendor = await prisma.user.upsert({
    where: { email: 'vendor@example.com' },
    update: {},
    create: {
      email: 'vendor@example.com',
      passwordHash,
      name: 'Fresh Farms Co.',
      role: 'vendor',
      phone: '+91 9876543210',
      businessName: 'Fresh Farms Co.',
      gstNumber: '29ABCDE1234F1Z5',
      rating: 4.5,
      totalOrders: 150,
      address: 'Farm Road, Punjab, India'
    }
  })

  const buyer = await prisma.user.upsert({
    where: { email: 'buyer@example.com' },
    update: {},
    create: {
      email: 'buyer@example.com',
      passwordHash,
      name: 'Metro Wholesale',
      role: 'buyer',
      phone: '+91 9876543211',
      businessName: 'Metro Wholesale Distributors',
      gstNumber: '29FGHIJ5678K2L6',
      rating: 4.2,
      totalOrders: 89,
      address: 'Market Street, Delhi, India'
    }
  })

  // Sample products
  await prisma.product.createMany({
    data: [
      {
        vendorId: vendor.id,
        name: 'Fresh Tomatoes',
        category: 'vegetables',
        description: 'Premium quality red tomatoes, freshly harvested',
        pricePerKg: 45,
        minimumOrderKg: 50,
        availableQuantityKg: 2000,
        unit: 'kg',
        freshness: 'A',
        grade: 'Premium',
        images: ['/fresh-red-tomatoes.jpg'],
        harvestDate: new Date('2024-12-20T10:00:00Z'),
        expiryDate: new Date('2024-12-30T10:00:00Z'),
        location: 'Punjab, India'
      },
      {
        vendorId: vendor.id,
        name: 'Organic Potatoes',
        category: 'vegetables',
        description: 'Certified organic potatoes, perfect for wholesale',
        pricePerKg: 35,
        minimumOrderKg: 100,
        availableQuantityKg: 5000,
        unit: 'kg',
        freshness: 'A',
        grade: 'Premium',
        images: ['/organic-potatoes.png'],
        harvestDate: new Date('2024-12-18T10:00:00Z'),
        location: 'Punjab, India'
      },
      {
        vendorId: vendor.id,
        name: 'Fresh Apples',
        category: 'fruits',
        description: 'Crisp and sweet apples, Grade A quality',
        pricePerKg: 120,
        minimumOrderKg: 25,
        availableQuantityKg: 1500,
        unit: 'kg',
        freshness: 'A',
        grade: 'Premium',
        images: ['/fresh-red-apples.png'],
        harvestDate: new Date('2024-12-19T10:00:00Z'),
        expiryDate: new Date('2025-01-15T10:00:00Z'),
        location: 'Himachal Pradesh, India'
      }
    ],
    skipDuplicates: true
  })

  console.log('Database seeded successfully')
}

main().catch(e => {
  console.error(e)
  process.exit(1)
}).finally(async () => {
  await prisma.$disconnect()
})
