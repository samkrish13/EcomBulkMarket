"use client"
import { useState } from "react"
import type React from "react"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { useMarketplace } from "@/contexts/marketplace-context"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { Order } from "@/lib/types"

export function CheckoutForm() {
  const { cart, products, placeOrder, clearCart } = useMarketplace()
  const { user } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    shippingAddress: user?.address || "",
    paymentMethod: "upi" as "upi" | "card" | "cod",
    notes: "",
  })

  const cartItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId)
      return product ? { ...item, product } : null
    })
    .filter(Boolean)

  const totalAmount = cartItems.reduce((sum, item) => {
    return sum + item!.product.pricePerKg * item!.quantityKg
  }, 0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    if (!formData.shippingAddress.trim()) {
      toast({
        title: "Missing shipping address",
        description: "Please provide a shipping address",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      // Group cart items by vendor
      const ordersByVendor = cartItems.reduce(
        (acc, item) => {
          if (!item) return acc
          const vendorId = item.product.vendorId
          if (!acc[vendorId]) {
            acc[vendorId] = []
          }
          acc[vendorId].push({
            productId: item.product.id,
            productName: item.product.name,
            quantityKg: item.quantityKg,
            pricePerKg: item.product.pricePerKg,
            totalPrice: item.product.pricePerKg * item.quantityKg,
          })
          return acc
        },
        {} as Record<string, any[]>,
      )

      // Create separate orders for each vendor
      const orderPromises = Object.entries(ordersByVendor).map(([vendorId, orderItems]) => {
        const vendorTotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0)

        const orderData: Omit<Order, "id" | "createdAt" | "updatedAt"> = {
          buyerId: user.id,
          vendorId,
          products: orderItems,
          totalAmount: vendorTotal,
          status: "pending",
          paymentMethod: formData.paymentMethod,
          paymentStatus: formData.paymentMethod === "cod" ? "pending" : "paid",
          shippingAddress: formData.shippingAddress,
        }

        return placeOrder(orderData)
      })

      await Promise.all(orderPromises)
      clearCart()

      toast({
        title: "Orders placed successfully!",
        description: `${orderPromises.length} order${orderPromises.length !== 1 ? "s" : ""} created`,
      })

      router.push("/dashboard/buyer")
    } catch (error) {
      toast({
        title: "Order failed",
        description: "Please try again",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  if (cart.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <h3 className="text-lg font-medium mb-2">Your cart is empty</h3>
          <p className="text-muted-foreground mb-4">Add some products to your cart to proceed with checkout</p>
          <Button onClick={() => router.push("/marketplace")}>Browse Products</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Checkout Form */}
      <Card>
        <CardHeader>
          <CardTitle>Checkout Details</CardTitle>
          <CardDescription>Complete your order information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="shippingAddress">Shipping Address *</Label>
              <Textarea
                id="shippingAddress"
                value={formData.shippingAddress}
                onChange={(e) => setFormData((prev) => ({ ...prev, shippingAddress: e.target.value }))}
                placeholder="Enter your complete shipping address"
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentMethod">Payment Method *</Label>
              <Select
                value={formData.paymentMethod}
                onValueChange={(value: "upi" | "card" | "cod") =>
                  setFormData((prev) => ({ ...prev, paymentMethod: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="upi">UPI Payment</SelectItem>
                  <SelectItem value="card">Credit/Debit Card</SelectItem>
                  <SelectItem value="cod">Cash on Delivery</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Order Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="Any special instructions for the vendor"
                rows={2}
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Placing Order..." : `Place Order - ₹${totalAmount.toLocaleString()}`}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Order Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
          <CardDescription>
            {cart.length} item{cart.length !== 1 ? "s" : ""} in your cart
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {cartItems.map((item) => {
              if (!item) return null
              const { product, quantityKg } = item
              const itemTotal = product.pricePerKg * quantityKg

              return (
                <div key={product.id} className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium">{product.name}</h4>
                    <p className="text-sm text-muted-foreground">{product.location}</p>
                    <p className="text-sm">
                      {quantityKg}kg × ₹{product.pricePerKg}/kg
                    </p>
                  </div>
                  <p className="font-medium">₹{itemTotal.toLocaleString()}</p>
                </div>
              )
            })}

            <Separator />

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>₹{totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Shipping:</span>
                <span>Calculated by vendor</span>
              </div>
              <Separator />
              <div className="flex justify-between font-medium text-lg">
                <span>Total:</span>
                <span>₹{totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
