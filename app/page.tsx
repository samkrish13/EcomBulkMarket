"use client"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Truck, Users, ShoppingCart, Star, ArrowRight, Leaf } from "lucide-react"

export default function HomePage() {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user) {
      router.push("/dashboard")
    }
  }, [user, router])

  if (user) {
    return null // Will redirect
  }

  const features = [
    {
      icon: ShoppingCart,
      title: "Bulk Trading",
      description: "Buy and sell fruits & vegetables in bulk quantities with minimum order requirements",
    },
    {
      icon: Users,
      title: "Multi-Vendor Platform",
      description: "Connect farmers, wholesalers, distributors, and retailers in one marketplace",
    },
    {
      icon: Truck,
      title: "Integrated Logistics",
      description: "Track your orders from farm to destination with real-time shipping updates",
    },
    {
      icon: Star,
      title: "Quality Assurance",
      description: "Grade-based quality system with freshness ratings and harvest date tracking",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Leaf className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary">VegMarket Pro</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => router.push("/marketplace")}>
              Browse Products
            </Button>
            <Button onClick={() => router.push("/auth")}>Get Started</Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-4xl mx-auto space-y-6">
          <Badge className="mb-4">India's Leading B2B Produce Platform</Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-balance">
            Bulk Trading Platform for <span className="text-primary">Fresh Produce</span>
          </h1>
          <p className="text-xl text-muted-foreground text-pretty max-w-2xl mx-auto">
            Connect directly with farmers, wholesalers, and distributors. Trade fruits and vegetables in bulk with
            transparent pricing, quality grades, and integrated logistics.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <Button size="lg" onClick={() => router.push("/auth")}>
              Start Trading
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => router.push("/marketplace")}>
              Browse Marketplace
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Why Choose VegMarket Pro?</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Built specifically for the wholesale produce industry with features that matter to your business
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="text-center">
              <CardHeader>
                <feature.icon className="h-12 w-12 mx-auto text-primary mb-4" />
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-pretty">{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="text-center py-12">
            <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Produce Business?</h2>
            <p className="text-lg mb-6 opacity-90">
              Join thousands of vendors and buyers already trading on VegMarket Pro
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button size="lg" variant="secondary">
                Register as Vendor
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              >
                Register as Buyer
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
          <p>&copy; 2025 VegMarket Pro. Built for the wholesale produce industry.</p>
        </div>
      </footer>
    </div>
  )
}
