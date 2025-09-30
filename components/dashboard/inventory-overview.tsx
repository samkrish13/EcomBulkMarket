"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { AlertTriangle, Edit } from "lucide-react"
import type { Product } from "@/lib/types"

interface InventoryOverviewProps {
  products: Product[]
  onEditProduct: (product: Product) => void
}

export function InventoryOverview({ products, onEditProduct }: InventoryOverviewProps) {
  const lowStockProducts = products.filter((p) => p.availableQuantityKg < p.minimumOrderKg * 2)
  const outOfStockProducts = products.filter((p) => p.availableQuantityKg === 0)

  const getStockLevel = (product: Product) => {
    const ratio = product.availableQuantityKg / (product.minimumOrderKg * 10) // Assume 10x min order is full stock
    return Math.min(ratio * 100, 100)
  }

  const getStockStatus = (product: Product) => {
    if (product.availableQuantityKg === 0) return "out-of-stock"
    if (product.availableQuantityKg < product.minimumOrderKg * 2) return "low-stock"
    return "in-stock"
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "out-of-stock":
        return "bg-red-100 text-red-800 border-red-200"
      case "low-stock":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "in-stock":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div className="space-y-6">
      {/* Stock Alerts */}
      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <CardTitle className="text-yellow-800">Stock Alerts</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {outOfStockProducts.length > 0 && (
              <div className="mb-3">
                <p className="text-sm font-medium text-red-800 mb-2">
                  {outOfStockProducts.length} product{outOfStockProducts.length !== 1 ? "s" : ""} out of stock
                </p>
                <div className="space-y-1">
                  {outOfStockProducts.slice(0, 3).map((product) => (
                    <p key={product.id} className="text-sm text-red-700">
                      • {product.name}
                    </p>
                  ))}
                  {outOfStockProducts.length > 3 && (
                    <p className="text-sm text-red-700">• +{outOfStockProducts.length - 3} more</p>
                  )}
                </div>
              </div>
            )}
            {lowStockProducts.length > 0 && (
              <div>
                <p className="text-sm font-medium text-yellow-800 mb-2">
                  {lowStockProducts.length} product{lowStockProducts.length !== 1 ? "s" : ""} running low
                </p>
                <div className="space-y-1">
                  {lowStockProducts.slice(0, 3).map((product) => (
                    <p key={product.id} className="text-sm text-yellow-700">
                      • {product.name} ({product.availableQuantityKg}kg remaining)
                    </p>
                  ))}
                  {lowStockProducts.length > 3 && (
                    <p className="text-sm text-yellow-700">• +{lowStockProducts.length - 3} more</p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Inventory List */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Overview</CardTitle>
          <CardDescription>Monitor your product stock levels</CardDescription>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">No products added yet</p>
          ) : (
            <div className="space-y-4">
              {products.map((product) => {
                const stockLevel = getStockLevel(product)
                const status = getStockStatus(product)

                return (
                  <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium">{product.name}</span>
                        <Badge className={getStatusColor(status)}>
                          {status === "out-of-stock" && "Out of Stock"}
                          {status === "low-stock" && "Low Stock"}
                          {status === "in-stock" && "In Stock"}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Available: {product.availableQuantityKg}kg</span>
                          <span className="text-muted-foreground">Min Order: {product.minimumOrderKg}kg</span>
                        </div>
                        <Progress value={stockLevel} className="h-2" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button variant="outline" size="sm" onClick={() => onEditProduct(product)}>
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
