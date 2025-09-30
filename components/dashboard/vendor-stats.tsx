"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Package, ShoppingCart, IndianRupee } from "lucide-react"
import type { Product, Order } from "@/lib/types"

interface VendorStatsProps {
  products: Product[]
  orders: Order[]
}

export function VendorStats({ products, orders }: VendorStatsProps) {
  const activeProducts = products.filter((p) => p.isActive).length
  const totalRevenue = orders.filter((o) => o.status === "delivered").reduce((sum, order) => sum + order.totalAmount, 0)
  const pendingOrders = orders.filter((o) => o.status === "pending" || o.status === "confirmed").length
  const totalInventory = products.reduce((sum, p) => sum + p.availableQuantityKg, 0)

  const stats = [
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString()}`,
      description: "From completed orders",
      icon: IndianRupee,
      trend: "+12.5%",
      trendUp: true,
    },
    {
      title: "Active Products",
      value: activeProducts.toString(),
      description: `${products.length} total products`,
      icon: Package,
      trend: "+2 this week",
      trendUp: true,
    },
    {
      title: "Pending Orders",
      value: pendingOrders.toString(),
      description: "Awaiting processing",
      icon: ShoppingCart,
      trend: "3 urgent",
      trendUp: false,
    },
    {
      title: "Total Inventory",
      value: `${totalInventory.toLocaleString()}kg`,
      description: "Available stock",
      icon: TrendingUp,
      trend: "85% capacity",
      trendUp: true,
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
            <div className="flex items-center pt-1">
              <Badge variant={stat.trendUp ? "default" : "secondary"} className="text-xs">
                {stat.trend}
              </Badge>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
