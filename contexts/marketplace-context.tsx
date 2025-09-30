"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { useAuth } from "./auth-context"
import type { Product, Order, CartItem } from "@/lib/types"

interface MarketplaceContextType {
  products: Product[]
  orders: Order[]
  cart: CartItem[]
  addToCart: (productId: string, quantityKg: number) => void
  removeFromCart: (productId: string) => void
  updateCartQuantity: (productId: string, quantityKg: number) => void
  clearCart: () => void
  placeOrder: (orderData: Omit<Order, "id" | "createdAt" | "updatedAt">) => Promise<string>
  updateOrderStatus: (orderId: string, newStatus: Order["status"]) => Promise<void>
  getProductsByVendor: (vendorId: string) => Product[]
  getOrdersByUser: (userId: string, role: "vendor" | "buyer") => Order[]
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined)

// Mock products for demonstration
const mockProducts: Product[] = [
  {
    id: "1",
    vendorId: "1",
    name: "Fresh Tomatoes",
    category: "vegetables",
    description: "Premium quality red tomatoes, freshly harvested",
    pricePerKg: 45,
    minimumOrderKg: 50,
    availableQuantityKg: 2000,
    unit: "kg",
    freshness: "A",
    grade: "Premium",
    images: ["/fresh-red-tomatoes.jpg"],
    harvestDate: "2024-12-20",
    expiryDate: "2024-12-30",
    location: "Punjab, India",
    isActive: true,
    createdAt: "2024-12-20T10:00:00Z",
    updatedAt: "2024-12-20T10:00:00Z",
  },
  {
    id: "2",
    vendorId: "1",
    name: "Organic Potatoes",
    category: "vegetables",
    description: "Certified organic potatoes, perfect for wholesale",
    pricePerKg: 35,
    minimumOrderKg: 100,
    availableQuantityKg: 5000,
    unit: "kg",
    freshness: "A",
    grade: "Premium",
    images: ["/organic-potatoes.png"],
    harvestDate: "2024-12-18",
    location: "Punjab, India",
    isActive: true,
    createdAt: "2024-12-18T10:00:00Z",
    updatedAt: "2024-12-18T10:00:00Z",
  },
  {
    id: "3",
    vendorId: "1",
    name: "Fresh Apples",
    category: "fruits",
    description: "Crisp and sweet apples, Grade A quality",
    pricePerKg: 120,
    minimumOrderKg: 25,
    availableQuantityKg: 1500,
    unit: "kg",
    freshness: "A",
    grade: "Premium",
    images: ["/fresh-red-apples.png"],
    harvestDate: "2024-12-19",
    expiryDate: "2025-01-15",
    location: "Himachal Pradesh, India",
    isActive: true,
    createdAt: "2024-12-19T10:00:00Z",
    updatedAt: "2024-12-19T10:00:00Z",
  },
]

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(mockProducts)
  const [orders, setOrders] = useState<Order[]>([])
  const [cart, setCart] = useState<CartItem[]>([])

  const { token } = useAuth()
  const apiBase = (process.env.NEXT_PUBLIC_API_BASE || "")
    .replace(/\/$/, "") || (typeof window !== "undefined" ? "http://127.0.0.1:8000" : "")

  useEffect(() => {
    const storedCart = localStorage.getItem("cart")
    if (storedCart) setCart(JSON.parse(storedCart))
  }, [])

  // Fetch products / orders when auth token present
  useEffect(() => {
    // Always try to get fresh product list if backend available
    const loadProducts = async () => {
      try {
  const res = await fetch(`${apiBase}/api/products/`)
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data)) {
            // transform snake_case from Python backend to camelCase Product type
            const mapped = data.map((p: any) => ({
              id: p.id,
              vendorId: p.vendor_id,
              name: p.name,
              category: p.category,
              description: p.description,
              pricePerKg: p.price_per_kg,
              minimumOrderKg: p.minimum_order_kg,
              availableQuantityKg: p.available_quantity_kg,
              unit: p.unit,
              freshness: p.freshness,
              grade: p.grade,
              images: p.images || [],
              harvestDate: p.harvest_date || undefined,
              expiryDate: p.expiry_date || undefined,
              location: p.location,
              isActive: p.is_active,
              createdAt: p.created_at || new Date().toISOString(),
              updatedAt: p.updated_at || new Date().toISOString(),
            }))
            setProducts(mapped)
          }
        }
      } catch {}
    }
    loadProducts()
  }, [apiBase])

  useEffect(() => {
    if (!token) return
    const loadAuthData = async () => {
      try {
        const res = await fetch(`${apiBase}/api/orders/`, { headers: { Authorization: `Bearer ${token}` } })
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data)) {
            const mapped = data.map((o: any) => ({
              id: o.id,
              buyerId: o.buyer_id,
              vendorId: o.vendor_id,
              totalAmount: o.total_amount,
              status: o.status,
              paymentMethod: o.payment_method,
              paymentStatus: o.payment_status,
              shippingAddress: o.shipping_address,
              trackingNumber: o.tracking_number,
              estimatedDelivery: o.estimated_delivery,
              products: (o.items || []).map((i: any) => ({
                productId: i.product_id,
                productName: i.product_name,
                quantityKg: i.quantity_kg,
                pricePerKg: i.price_per_kg,
                totalPrice: i.total_price,
              })),
              createdAt: o.created_at || new Date().toISOString(),
              updatedAt: o.updated_at || new Date().toISOString(),
            }))
            setOrders(mapped)
          }
        }
      } catch {}
    }
    loadAuthData()
  }, [token, apiBase])

  const addToCart = (productId: string, quantityKg: number) => {
    const existingItem = cart.find((item) => item.productId === productId)
    let newCart: CartItem[]

    if (existingItem) {
      newCart = cart.map((item) =>
        item.productId === productId ? { ...item, quantityKg: item.quantityKg + quantityKg } : item,
      )
    } else {
      newCart = [...cart, { productId, quantityKg }]
    }

    setCart(newCart)
    localStorage.setItem("cart", JSON.stringify(newCart))
  }

  const removeFromCart = (productId: string) => {
    const newCart = cart.filter((item) => item.productId !== productId)
    setCart(newCart)
    localStorage.setItem("cart", JSON.stringify(newCart))
  }

  const updateCartQuantity = (productId: string, quantityKg: number) => {
    if (quantityKg <= 0) {
      removeFromCart(productId)
      return
    }

    const newCart = cart.map((item) => (item.productId === productId ? { ...item, quantityKg } : item))
    setCart(newCart)
    localStorage.setItem("cart", JSON.stringify(newCart))
  }

  const clearCart = () => {
    setCart([])
    localStorage.removeItem("cart")
  }

  const placeOrder = async (orderData: Omit<Order, "id" | "createdAt" | "updatedAt">): Promise<string> => {
    if (token) {
      const res = await fetch(`${apiBase}/api/orders/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          vendor_id: orderData.vendorId,
          payment_method: orderData.paymentMethod,
          shipping_address: orderData.shippingAddress,
          items: orderData.products.map((p) => ({
            product_id: p.productId,
            product_name: p.productName,
            quantity_kg: p.quantityKg,
            price_per_kg: p.pricePerKg,
          })),
        }),
      })
      if (res.ok) {
        const newOrder = await res.json()
        const mapped = {
          id: newOrder.id,
          buyerId: newOrder.buyer_id,
            vendorId: newOrder.vendor_id,
            totalAmount: newOrder.total_amount,
            status: newOrder.status,
            paymentMethod: newOrder.payment_method,
            paymentStatus: newOrder.payment_status,
            shippingAddress: newOrder.shipping_address,
            trackingNumber: newOrder.tracking_number,
            estimatedDelivery: newOrder.estimated_delivery,
            products: (newOrder.items || []).map((i: any) => ({
              productId: i.product_id,
              productName: i.product_name,
              quantityKg: i.quantity_kg,
              pricePerKg: i.price_per_kg,
              totalPrice: i.total_price,
            })),
            createdAt: newOrder.created_at || new Date().toISOString(),
            updatedAt: newOrder.updated_at || new Date().toISOString(),
        }
        setOrders((o) => [mapped as any, ...o])
        return mapped.id
      }
    }
    // fallback local
    const orderId = Date.now().toString()
    const newOrder: Order = { ...orderData, id: orderId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    setOrders((o) => [newOrder, ...o])
    return orderId
  }

  const updateOrderStatus = async (orderId: string, newStatus: Order["status"]): Promise<void> => {
    if (token) {
      const res = await fetch(`${apiBase}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        const upd = await res.json()
        setOrders((prev) => prev.map((o) => (o.id === orderId ? {
          ...o,
          status: upd.status,
          trackingNumber: upd.tracking_number || o.trackingNumber,
          estimatedDelivery: upd.estimated_delivery || o.estimatedDelivery,
          updatedAt: upd.updated_at || new Date().toISOString(),
        } : o)))
        return
      }
    }
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: newStatus,
              updatedAt: new Date().toISOString(),
              ...(newStatus === "shipped" && !order.trackingNumber
                ? { trackingNumber: `TRK${Date.now().toString().slice(-8)}` }
                : {}),
              ...(newStatus === "shipped" && !order.estimatedDelivery
                ? {
                    estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
                  }
                : {}),
            }
          : order,
      ),
    )
  }

  const getProductsByVendor = (vendorId: string) => {
    return products.filter((product) => product.vendorId === vendorId)
  }

  const getOrdersByUser = (userId: string, role: "vendor" | "buyer") => {
    return orders.filter((order) => (role === "vendor" ? order.vendorId === userId : order.buyerId === userId))
  }

  return (
    <MarketplaceContext.Provider
      value={{
        products,
        orders,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        placeOrder,
        updateOrderStatus,
        getProductsByVendor,
        getOrdersByUser,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  )
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext)
  if (context === undefined) {
    throw new Error("useMarketplace must be used within a MarketplaceProvider")
  }
  return context
}
