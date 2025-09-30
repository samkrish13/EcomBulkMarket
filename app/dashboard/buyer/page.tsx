"use client"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { useMarketplace } from "@/contexts/marketplace-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { CartSidebar } from "@/components/cart/cart-sidebar"
import { ShoppingCart, Package, TrendingUp, Clock, IndianRupee, Store } from "lucide-react"
import type { Order } from "@/lib/types"

export default function BuyerDashboard() {
  const { user, logout } = useAuth()
  const { orders, getOrdersByUser } = useMarketplace()
  const router = useRouter()

  const buyerOrders = user ? getOrdersByUser(user.id, "buyer") : []

  useEffect(() => {
    if (!user) {
      router.push("/auth")
      return
    }

    if (user.role !== "buyer") {
      router.push("/dashboard")
      return
    }
  }, [user, router])

  if (!user || user.role !== "buyer") {
    return null
  }

  const totalSpent = buyerOrders
    .filter((o) => o.status === "delivered")
    .reduce((sum, order) => sum + order.totalAmount, 0)
  const pendingOrders = buyerOrders.filter((o) => o.status === "pending" || o.status === "confirmed").length
  const completedOrders = buyerOrders.filter((o) => o.status === "delivered").length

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

  const stats = [
    {
      title: "Total Spent",
      value: `₹${totalSpent.toLocaleString()}`,
      description: "On completed orders",
      icon: IndianRupee,
    },
    {
      title: "Pending Orders",
      value: pendingOrders.toString(),
      description: "Awaiting processing",
      icon: Clock,
    },
    {
      title: "Completed Orders",
      value: completedOrders.toString(),
      description: "Successfully delivered",
      icon: Package,
    },
    {
      title: "Total Orders",
      value: buyerOrders.length.toString(),
      description: "All time orders",
      icon: TrendingUp,
    },
  ]

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-balance">Buyer Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user.name}</p>
        </div>
        <div className="flex items-center gap-4">
          <CartSidebar />
          <Button onClick={() => router.push("/marketplace")}>
            <Store className="h-4 w-4 mr-2" />
            Browse Marketplace
          </Button>
          <Button variant="outline" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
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
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="orders" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="orders" className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            My Orders
          </TabsTrigger>
          <TabsTrigger value="marketplace" className="flex items-center gap-2">
            <Store className="h-4 w-4" />
            Browse Products
          </TabsTrigger>
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Profile
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">Order History</h2>
            <p className="text-muted-foreground">Track your bulk produce orders</p>
          </div>

          {buyerOrders.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No orders yet</h3>
                <p className="text-muted-foreground mb-4">Start shopping for fresh produce</p>
                <Button onClick={() => router.push("/marketplace")}>Browse Marketplace</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {buyerOrders
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((order) => (
                  <Card key={order.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            Order #{order.id.slice(-6)}
                            <Badge className={getStatusColor(order.status)}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </Badge>
                          </CardTitle>
                          <CardDescription>
                            {new Date(order.createdAt).toLocaleDateString()} • ₹{order.totalAmount.toLocaleString()}
                          </CardDescription>
                        </div>
                        <Button variant="outline" onClick={() => router.push(`/dashboard/orders/${order.id}`)}>
                          View Details
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">
                          {order.products.length} item{order.products.length !== 1 ? "s" : ""}
                        </p>
                        <div className="space-y-1">
                          {order.products.slice(0, 2).map((item, index) => (
                            <div key={index} className="flex justify-between text-sm">
                              <span>{item.productName}</span>
                              <span>
                                {item.quantityKg}kg × ₹{item.pricePerKg}
                              </span>
                            </div>
                          ))}
                          {order.products.length > 2 && (
                            <p className="text-sm text-muted-foreground">
                              +{order.products.length - 2} more item{order.products.length - 2 !== 1 ? "s" : ""}
                            </p>
                          )}
                        </div>
                        {order.trackingNumber && (
                          <p className="text-sm">
                            <span className="font-medium">Tracking:</span> {order.trackingNumber}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="marketplace" className="space-y-6">
          <div className="text-center py-12">
            <Store className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-medium mb-2">Browse Fresh Produce</h3>
            <p className="text-muted-foreground mb-6">Discover quality fruits and vegetables from verified vendors</p>
            <Button onClick={() => router.push("/marketplace")} size="lg">
              Go to Marketplace
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
              <CardDescription>Your buyer profile and business details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Business Name</p>
                  <p className="text-muted-foreground">{user.businessName || "Not provided"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">GST Number</p>
                  <p className="text-muted-foreground">{user.gstNumber || "Not provided"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Phone</p>
                  <p className="text-muted-foreground">{user.phone || "Not provided"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Total Orders</p>
                  <p className="text-muted-foreground">{buyerOrders.length}</p>
                </div>
              </div>
              <Button variant="outline">Edit Profile</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
