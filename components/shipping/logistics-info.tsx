"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Truck, Phone, Globe, MapPin, Clock, Package } from "lucide-react"
import type { Order, LogisticsProvider } from "@/lib/types"

interface LogisticsInfoProps {
  order: Order
  provider?: LogisticsProvider
}

export function LogisticsInfo({ order, provider }: LogisticsInfoProps) {
  const mockProvider: LogisticsProvider = {
    id: "1",
    name: "FreshLogistics Express",
    trackingUrl: "https://freshlogistics.com/track/",
    supportedRegions: ["North India", "Punjab", "Delhi", "Haryana"],
    isActive: true,
  }

  const logisticsProvider = provider || mockProvider

  const handleTrackExternal = () => {
    if (order.trackingNumber) {
      window.open(`${logisticsProvider.trackingUrl}${order.trackingNumber}`, "_blank")
    }
  }

  const handleContactSupport = () => {
    // In a real app, this would open a support chat or phone call
    console.log("[v0] Contacting logistics support for order:", order.id)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5" />
          Logistics Information
        </CardTitle>
        <CardDescription>Shipping and delivery details</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Logistics Provider */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Logistics Partner</h4>
            <Badge variant="secondary">{logisticsProvider.name}</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span>Service Regions: {logisticsProvider.supportedRegions.join(", ")}</span>
            </div>
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <span>Specialized in bulk produce</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Shipping Details */}
        <div className="space-y-3">
          <h4 className="font-medium">Shipping Details</h4>
          <div className="space-y-2 text-sm">
            {order.trackingNumber && (
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Tracking Number:</span>
                <code className="bg-muted px-2 py-1 rounded text-xs">{order.trackingNumber}</code>
              </div>
            )}
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <span className="font-medium">Delivery Address:</span>
                <p className="text-muted-foreground">{order.shippingAddress}</p>
              </div>
            </div>
            {order.estimatedDelivery && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Estimated Delivery:</span>
                <span>{new Date(order.estimatedDelivery).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="space-y-3">
          <h4 className="font-medium">Tracking Actions</h4>
          <div className="flex flex-col gap-2">
            {order.trackingNumber && (
              <Button variant="outline" onClick={handleTrackExternal} className="justify-start bg-transparent">
                <Globe className="h-4 w-4 mr-2" />
                Track on {logisticsProvider.name} Website
              </Button>
            )}
            <Button variant="outline" onClick={handleContactSupport} className="justify-start bg-transparent">
              <Phone className="h-4 w-4 mr-2" />
              Contact Logistics Support
            </Button>
          </div>
        </div>

        {/* Delivery Instructions */}
        <div className="p-3 bg-muted/50 rounded-lg">
          <h5 className="font-medium text-sm mb-2">Delivery Instructions</h5>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Ensure someone is available to receive the bulk delivery</li>
            <li>• Check product quality upon delivery</li>
            <li>• Report any issues within 24 hours</li>
            <li>• Keep delivery receipt for warranty claims</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
