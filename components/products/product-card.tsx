"use client"
import Image from "next/image"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Calendar, Package } from "lucide-react"
import type { Product } from "@/lib/types"
import { useAuth } from "@/contexts/auth-context"
import { useMarketplace } from "@/contexts/marketplace-context"
import { useToast } from "@/hooks/use-toast"

interface ProductCardProps {
  product: Product
  onEdit?: (product: Product) => void
  showActions?: boolean
}

export function ProductCard({ product, onEdit, showActions = true }: ProductCardProps) {
  const { user } = useAuth()
  const { addToCart } = useMarketplace()
  const { toast } = useToast()

  const handleAddToCart = () => {
    if (!user) {
      toast({
        title: "Please login",
        description: "You need to login to add items to cart",
        variant: "destructive",
      })
      return
    }

    if (user.role !== "buyer") {
      toast({
        title: "Access denied",
        description: "Only buyers can add items to cart",
        variant: "destructive",
      })
      return
    }

    addToCart(product.id, product.minimumOrderKg)
    toast({
      title: "Added to cart",
      description: `${product.minimumOrderKg}kg of ${product.name} added to cart`,
    })
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(price)
  }

  const getFreshnessColor = (freshness: string) => {
    switch (freshness) {
      case "A":
        return "bg-green-100 text-green-800 border-green-200"
      case "B":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "C":
        return "bg-orange-100 text-orange-800 border-orange-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "Premium":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "Standard":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "Economy":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <Card className="h-full flex flex-col hover:shadow-lg transition-shadow">
      <CardHeader className="p-0">
        <div className="relative h-48 w-full">
          <Image
            src={product.images[0] || "/placeholder.svg?height=200&width=300&query=fresh vegetables"}
            alt={product.name}
            fill
            className="object-cover rounded-t-lg"
          />
          <div className="absolute top-2 right-2 flex gap-1">
            <Badge className={getFreshnessColor(product.freshness)}>Grade {product.freshness}</Badge>
            <Badge className={getGradeColor(product.grade)}>{product.grade}</Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold text-lg text-balance">{product.name}</h3>
            <p className="text-sm text-muted-foreground text-pretty">{product.description}</p>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{product.location}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">{formatPrice(product.pricePerKg)}/kg</p>
                <p className="text-muted-foreground">Price</p>
              </div>
            </div>
            <div>
              <p className="font-medium">{product.minimumOrderKg}kg</p>
              <p className="text-muted-foreground">Min. Order</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium">{product.availableQuantityKg.toLocaleString()}kg</p>
              <p className="text-muted-foreground">Available</p>
            </div>
            {product.harvestDate && (
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium">{new Date(product.harvestDate).toLocaleDateString()}</p>
                  <p className="text-muted-foreground">Harvested</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>

      {showActions && (
        <CardFooter className="p-4 pt-0">
          <div className="flex gap-2 w-full">
            {user?.role === "buyer" && (
              <Button onClick={handleAddToCart} className="flex-1">
                Add to Cart
              </Button>
            )}
            {user?.id === product.vendorId && onEdit && (
              <Button variant="outline" onClick={() => onEdit(product)} className="flex-1">
                Edit Product
              </Button>
            )}
          </div>
        </CardFooter>
      )}
    </Card>
  )
}
