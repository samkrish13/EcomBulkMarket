"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { useMarketplace } from "@/contexts/marketplace-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { VendorStats } from "@/components/dashboard/vendor-stats"
import { RecentOrders } from "@/components/dashboard/recent-orders"
import { InventoryOverview } from "@/components/dashboard/inventory-overview"
import { ProductForm } from "@/components/products/product-form"
import { ProductList } from "@/components/products/product-list"
import { Plus, BarChart3, Package, ShoppingCart, Settings } from "lucide-react"
import type { Product } from "@/lib/types"

export default function VendorDashboard() {
  const { user, logout } = useAuth()
  const { products, orders, getProductsByVendor, getOrdersByUser } = useMarketplace()
  const router = useRouter()
  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | undefined>()

  const vendorProducts = user ? getProductsByVendor(user.id) : []
  const vendorOrders = user ? getOrdersByUser(user.id, "vendor") : []

  useEffect(() => {
    if (!user) {
      router.push("/auth")
      return
    }

    if (user.role !== "vendor") {
      router.push("/dashboard")
      return
    }
  }, [user, router])

  if (!user || user.role !== "vendor") {
    return null
  }

  const handleAddProduct = (productData: Omit<Product, "id" | "createdAt" | "updatedAt">) => {
    // In a real app, this would make an API call
    console.log("[v0] Adding product:", productData)
    setShowProductForm(false)
    setEditingProduct(undefined)
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setShowProductForm(true)
  }

  const handleViewOrder = (orderId: string) => {
    router.push(`/dashboard/orders/${orderId}`)
  }

  if (showProductForm) {
    return (
      <div className="container mx-auto p-6">
        <ProductForm
          product={editingProduct}
          onSubmit={handleAddProduct}
          onCancel={() => {
            setShowProductForm(false)
            setEditingProduct(undefined)
          }}
        />
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-balance">Vendor Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user.name}</p>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={() => setShowProductForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
          <Button variant="outline" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <VendorStats products={vendorProducts} orders={vendorOrders} />

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="products" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Products
          </TabsTrigger>
          <TabsTrigger value="orders" className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            Orders
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentOrders orders={vendorOrders} onViewOrder={handleViewOrder} />
            <InventoryOverview products={vendorProducts} onEditProduct={handleEditProduct} />
          </div>
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">My Products</h2>
              <p className="text-muted-foreground">Manage your product listings</p>
            </div>
            <Button onClick={() => setShowProductForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </div>
          <ProductList products={vendorProducts} onEditProduct={handleEditProduct} showFilters={false} />
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold">Order Management</h2>
            <p className="text-muted-foreground">Track and manage your orders</p>
          </div>
          {vendorOrders.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No orders yet</h3>
                <p className="text-muted-foreground">Orders from buyers will appear here</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {vendorOrders.map((order) => (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Order #{order.id.slice(-6)}</CardTitle>
                      <Button variant="outline" onClick={() => handleViewOrder(order.id)}>
                        View Details
                      </Button>
                    </div>
                    <CardDescription>
                      {new Date(order.createdAt).toLocaleDateString()} • ₹{order.totalAmount.toLocaleString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {order.products.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span>{item.productName}</span>
                          <span>
                            {item.quantityKg}kg × ₹{item.pricePerKg} = ₹{item.totalPrice.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
              <CardDescription>Manage your vendor profile and business details</CardDescription>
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
                  <p className="text-sm font-medium">Rating</p>
                  <p className="text-muted-foreground">{user.rating || 0}/5 stars</p>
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
