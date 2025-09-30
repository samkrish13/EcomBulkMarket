"use client"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { MapPin, Calendar, Package, Truck, CheckCircle, Clock, User, Phone, Building } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { Order } from "@/lib/types"

interface OrderDetailsProps {
  order: Order
  onStatusUpdate?: (orderId: string, newStatus: Order["status"]) => void
}

export function OrderDetails({ order, onStatusUpdate }: OrderDetailsProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [updating, setUpdating] = useState(false)

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "confirmed":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "packed":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "shipped":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "delivered":
        return "bg-green-100 text-green-800 border-green-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusIcon = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />
      case "confirmed":
        return <CheckCircle className="h-4 w-4" />
      case "packed":
        return <Package className="h-4 w-4" />
      case "shipped":
        return <Truck className="h-4 w-4" />
      case "delivered":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const canUpdateStatus = user?.role === "vendor" && user.id === order.vendorId

  const getNextStatuses = (currentStatus: Order["status"]): Order["status"][] => {
    switch (currentStatus) {
      case "pending":
        return ["confirmed", "cancelled"]
      case "confirmed":
        return ["packed", "cancelled"]
      case "packed":
        return ["shipped"]
      case "shipped":
        return ["delivered"]
      default:
        return []
    }
  }

  const handleStatusUpdate = async (newStatus: Order["status"]) => {
    if (!onStatusUpdate) return

    setUpdating(true)
    try {
      await onStatusUpdate(order.id, newStatus)
      toast({
        title: "Order status updated",
        description: `Order #${order.id.slice(-6)} is now ${newStatus}`,
      })
    } catch (error) {
      toast({
        title: "Update failed",
        description: "Please try again",
        variant: "destructive",
      })
    } finally {
      setUpdating(false)
    }
  }

  const generateInvoice = () => {
    // In a real app, this would generate a PDF invoice
    const invoiceData = {
      orderId: order.id,
      date: new Date(order.createdAt).toLocaleDateString(),
      items: order.products,
      total: order.totalAmount,
      paymentMethod: order.paymentMethod,
      shippingAddress: order.shippingAddress,
    }

    console.log("[v0] Generating invoice:", invoiceData)
    toast({
      title: "Invoice generated",
      description: "Invoice has been downloaded",
    })
  }

  return (
    <div className="space-y-6">
      {/* Order Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Order #{order.id.slice(-6)}
                <Badge className={getStatusColor(order.status)}>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(order.status)}
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </div>
                </Badge>
              </CardTitle>
              <CardDescription>
                Placed on {new Date(order.createdAt).toLocaleDateString()} • ₹{order.totalAmount.toLocaleString()}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={generateInvoice}>
                Download Invoice
              </Button>
              {canUpdateStatus && getNextStatuses(order.status).length > 0 && (
                <Select
                  value={order.status}
                  onValueChange={(value: Order["status"]) => handleStatusUpdate(value)}
                  disabled={updating}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={order.status} disabled>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </SelectItem>
                    {getNextStatuses(order.status).map((status) => (
                      <SelectItem key={status} value={status}>
                        Mark as {status.charAt(0).toUpperCase() + status.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Items */}
        <Card>
          <CardHeader>
            <CardTitle>Order Items</CardTitle>
            <CardDescription>
              {order.products.length} item{order.products.length !== 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {order.products.map((item, index) => (
                <div key={index} className="flex justify-between items-start p-3 border rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium">{item.productName}</h4>
                    <p className="text-sm text-muted-foreground">
                      {item.quantityKg}kg × ₹{item.pricePerKg}/kg
                    </p>
                  </div>
                  <p className="font-medium">₹{item.totalPrice.toLocaleString()}</p>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-medium text-lg">
                <span>Total Amount:</span>
                <span>₹{order.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Information */}
        <div className="space-y-6">
          {/* Payment & Shipping */}
          <Card>
            <CardHeader>
              <CardTitle>Payment & Shipping</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">
                  <Package className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium">Payment Method</p>
                  <p className="text-sm text-muted-foreground">
                    {order.paymentMethod.toUpperCase()} • {order.paymentStatus}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-muted rounded-lg">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium">Shipping Address</p>
                  <p className="text-sm text-muted-foreground">{order.shippingAddress}</p>
                </div>
              </div>
              {order.trackingNumber && (
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <Truck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-medium">Tracking Number</p>
                    <p className="text-sm text-muted-foreground">{order.trackingNumber}</p>
                  </div>
                </div>
              )}
              {order.estimatedDelivery && (
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-medium">Estimated Delivery</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(order.estimatedDelivery).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium">{user?.role === "vendor" ? "Buyer" : "Vendor"}</p>
                  <p className="text-sm text-muted-foreground">
                    {user?.role === "vendor" ? `Buyer ID: ${order.buyerId}` : `Vendor ID: ${order.vendorId}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium">Phone</p>
                  <p className="text-sm text-muted-foreground">Contact via platform messaging</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">
                  <Building className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium">Business</p>
                  <p className="text-sm text-muted-foreground">Verified business account</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
