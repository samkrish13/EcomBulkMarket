"use client"
import { useState } from "react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ShoppingCart, Plus, Minus, Trash2 } from "lucide-react"
import { useMarketplace } from "@/contexts/marketplace-context"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"

export function CartSidebar() {
  const { cart, products, updateCartQuantity, removeFromCart, clearCart } = useMarketplace()
  const { user } = useAuth()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)

  const cartItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId)
      return product ? { ...item, product } : null
    })
    .filter(Boolean)

  const totalAmount = cartItems.reduce((sum, item) => {
    return sum + item!.product.pricePerKg * item!.quantityKg
  }, 0)

  const totalItems = cart.reduce((sum, item) => sum + item.quantityKg, 0)

  const handleCheckout = () => {
    if (!user) {
      router.push("/auth")
      return
    }
    setIsOpen(false)
    router.push("/checkout")
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="relative bg-transparent">
          <ShoppingCart className="h-4 w-4 mr-2" />
          Cart
          {cart.length > 0 && (
            <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
              {cart.length}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Shopping Cart</SheetTitle>
          <SheetDescription>
            {cart.length === 0 ? "Your cart is empty" : `${cart.length} item${cart.length !== 1 ? "s" : ""} in cart`}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col h-full">
          {cart.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Your cart is empty</p>
                <Button variant="outline" onClick={() => setIsOpen(false)} className="mt-4 bg-transparent">
                  Continue Shopping
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto py-4">
                <div className="space-y-4">
                  {cartItems.map((item) => {
                    if (!item) return null
                    const { product, quantityKg } = item
                    const itemTotal = product.pricePerKg * quantityKg

                    return (
                      <div key={product.id} className="flex items-center gap-3 p-3 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{product.name}</h4>
                          <p className="text-xs text-muted-foreground">{product.location}</p>
                          <p className="text-sm font-medium">₹{product.pricePerKg}/kg</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateCartQuantity(product.id, quantityKg - product.minimumOrderKg)}
                            disabled={quantityKg <= product.minimumOrderKg}
                            className="h-8 w-8 p-0"
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-sm font-medium w-12 text-center">{quantityKg}kg</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateCartQuantity(product.id, quantityKg + product.minimumOrderKg)}
                            disabled={quantityKg + product.minimumOrderKg > product.availableQuantityKg}
                            className="h-8 w-8 p-0"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">₹{itemTotal.toLocaleString()}</p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(product.id)}
                            className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="border-t pt-4 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Total Quantity:</span>
                    <span>{totalItems.toLocaleString()}kg</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>Total Amount:</span>
                    <span>₹{totalAmount.toLocaleString()}</span>
                  </div>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Button onClick={handleCheckout} className="w-full">
                    Proceed to Checkout
                  </Button>
                  <Button variant="outline" onClick={clearCart} className="w-full bg-transparent">
                    Clear Cart
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
