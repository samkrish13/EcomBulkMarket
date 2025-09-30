export type UserRole = "vendor" | "buyer" | "admin"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  phone?: string
  address?: string
  businessName?: string
  gstNumber?: string
  rating?: number
  totalOrders?: number
  joinedDate: string
}

export interface Product {
  id: string
  vendorId: string
  name: string
  category: "fruits" | "vegetables"
  description: string
  pricePerKg: number
  minimumOrderKg: number
  availableQuantityKg: number
  unit: "kg" | "tonnes"
  freshness: "A" | "B" | "C"
  grade: "Premium" | "Standard" | "Economy"
  images: string[]
  harvestDate?: string
  expiryDate?: string
  location: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Order {
  id: string
  buyerId: string
  vendorId: string
  products: OrderItem[]
  totalAmount: number
  status: "pending" | "confirmed" | "packed" | "shipped" | "delivered" | "cancelled"
  paymentMethod: "upi" | "card" | "cod"
  paymentStatus: "pending" | "paid" | "failed"
  shippingAddress: string
  trackingNumber?: string
  estimatedDelivery?: string
  createdAt: string
  updatedAt: string
}

export interface OrderItem {
  productId: string
  productName: string
  quantityKg: number
  pricePerKg: number
  totalPrice: number
}

export interface CartItem {
  productId: string
  quantityKg: number
}

export interface ShippingUpdate {
  id: string
  orderId: string
  status: "picked_up" | "in_transit" | "out_for_delivery" | "delivered" | "exception"
  location: string
  timestamp: string
  description: string
  estimatedDelivery?: string
}

export interface LogisticsProvider {
  id: string
  name: string
  trackingUrl: string
  supportedRegions: string[]
  isActive: boolean
}
