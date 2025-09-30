"use client"
import { useMarketplace } from "@/contexts/marketplace-context"
import { ProductList } from "@/components/products/product-list"
import { CartSidebar } from "@/components/cart/cart-sidebar"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { ArrowLeft, Leaf } from "lucide-react"

export default function MarketplacePage() {
  const { products } = useMarketplace()
  const router = useRouter()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => router.push("/")} className="bg-transparent">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Home
            </Button>
            <div className="flex items-center gap-2">
              <Leaf className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold text-primary">VegMarket Pro</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <CartSidebar />
            <Button onClick={() => router.push("/auth")}>Login</Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Bulk Produce Marketplace</h1>
          <p className="text-muted-foreground">
            Discover fresh fruits and vegetables from verified vendors across India
          </p>
        </div>

        <ProductList products={products} showFilters={true} showActions={true} />
      </main>
    </div>
  )
}
