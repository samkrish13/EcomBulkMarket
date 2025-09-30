"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { useMarketplace } from "@/contexts/marketplace-context"
import { Button } from "@/components/ui/button"
import { OrderDetails } from "@/components/orders/order-details"
import { OrderStatusTimeline } from "@/components/orders/order-status-timeline"
import { TrackingMap } from "@/components/shipping/tracking-map"
import { LogisticsInfo } from "@/components/shipping/logistics-info"
import { DeliveryConfirmation } from "@/components/shipping/delivery-confirmation"
import { ArrowLeft } from "lucide-react"
import type { Order, ShippingUpdate } from "@/lib/types"

interface OrderPageProps {
  params: {
    orderId: string
  }
}

export default function OrderPage({ params }: OrderPageProps) {
  const { user } = useAuth()
  const { orders, updateOrderStatus } = useMarketplace()
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)
  const [shippingUpdates, setShippingUpdates] = useState<ShippingUpdate[]>([])

  useEffect(() => {
    if (!user) {
      router.push("/auth")
      return
    }

    const foundOrder = orders.find((o) => o.id === params.orderId)
    if (!foundOrder) {
      router.push("/dashboard")
      return
    }

    // Check if user has access to this order
    const hasAccess =
      (user.role === "vendor" && foundOrder.vendorId === user.id) ||
      (user.role === "buyer" && foundOrder.buyerId === user.id) ||
      user.role === "admin"

    if (!hasAccess) {
      router.push("/dashboard")
      return
    }

    setOrder(foundOrder)

    // Generate mock shipping updates for shipped orders
    if (foundOrder.status === "shipped" || foundOrder.status === "delivered") {
      const mockUpdates: ShippingUpdate[] = [
        {
          id: "1",
          orderId: foundOrder.id,
          status: "picked_up",
          location: "Vendor Warehouse, Punjab",
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          description: "Package picked up from vendor",
        },
        {
          id: "2",
          orderId: foundOrder.id,
          status: "in_transit",
          location: "Delhi Distribution Center",
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          description: "Package in transit to destination city",
        },
        {
          id: "3",
          orderId: foundOrder.id,
          status: "out_for_delivery",
          location: "Local Delivery Hub",
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          description: "Out for delivery to your address",
          estimatedDelivery: foundOrder.estimatedDelivery,
        },
      ]

      if (foundOrder.status === "delivered") {
        mockUpdates.push({
          id: "4",
          orderId: foundOrder.id,
          status: "delivered",
          location: "Delivery Address",
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          description: "Package delivered successfully",
        })
      }

      setShippingUpdates(mockUpdates)
    }
  }, [user, orders, params.orderId, router])

  const handleStatusUpdate = async (orderId: string, newStatus: Order["status"]) => {
    await updateOrderStatus(orderId, newStatus)

    // Update local state
    setOrder((prev) => {
      if (!prev) return null
      return {
        ...prev,
        status: newStatus,
        updatedAt: new Date().toISOString(),
        ...(newStatus === "shipped" && !prev.trackingNumber
          ? { trackingNumber: `TRK${Date.now().toString().slice(-8)}` }
          : {}),
        ...(newStatus === "shipped" && !prev.estimatedDelivery
          ? {
              estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            }
          : {}),
      }
    })
  }

  const handleConfirmDelivery = async (orderId: string, feedback: string, rating: number) => {
    console.log("[v0] Confirming delivery:", { orderId, feedback, rating })
    await handleStatusUpdate(orderId, "delivered")
  }

  if (!user || !order) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading order details...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Order Details</h1>
          <p className="text-muted-foreground">Manage and track your order</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Details - Takes 2 columns */}
        <div className="lg:col-span-2 space-y-6">
          <OrderDetails order={order} onStatusUpdate={handleStatusUpdate} />

          {(order.status === "shipped" || order.status === "delivered") && (
            <>
              <TrackingMap updates={shippingUpdates} trackingNumber={order.trackingNumber || ""} />
              <LogisticsInfo order={order} />
            </>
          )}

          {user.role === "buyer" && <DeliveryConfirmation order={order} onConfirmDelivery={handleConfirmDelivery} />}
        </div>

        {/* Order Timeline - Takes 1 column */}
        <div>
          <OrderStatusTimeline order={order} />
        </div>
      </div>
    </div>
  )
}
