"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Truck, Clock, CheckCircle, AlertTriangle } from "lucide-react"
import type { ShippingUpdate } from "@/lib/types"

interface TrackingMapProps {
  updates: ShippingUpdate[]
  trackingNumber: string
}

export function TrackingMap({ updates, trackingNumber }: TrackingMapProps) {
  const getStatusIcon = (status: ShippingUpdate["status"]) => {
    switch (status) {
      case "picked_up":
        return <CheckCircle className="h-4 w-4" />
      case "in_transit":
        return <Truck className="h-4 w-4" />
      case "out_for_delivery":
        return <MapPin className="h-4 w-4" />
      case "delivered":
        return <CheckCircle className="h-4 w-4" />
      case "exception":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: ShippingUpdate["status"]) => {
    switch (status) {
      case "picked_up":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "in_transit":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "out_for_delivery":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "delivered":
        return "bg-green-100 text-green-800 border-green-200"
      case "exception":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const sortedUpdates = [...updates].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

  const latestUpdate = sortedUpdates[0]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5" />
          Live Tracking
        </CardTitle>
        <CardDescription>Tracking Number: {trackingNumber}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Current Status */}
        {latestUpdate && (
          <div className="mb-6 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Badge className={getStatusColor(latestUpdate.status)}>
                <div className="flex items-center gap-1">
                  {getStatusIcon(latestUpdate.status)}
                  {latestUpdate.status.replace("_", " ").toUpperCase()}
                </div>
              </Badge>
            </div>
            <p className="font-medium">{latestUpdate.description}</p>
            <p className="text-sm text-muted-foreground">
              {latestUpdate.location} • {new Date(latestUpdate.timestamp).toLocaleString()}
            </p>
            {latestUpdate.estimatedDelivery && (
              <p className="text-sm text-muted-foreground mt-1">
                Estimated delivery: {new Date(latestUpdate.estimatedDelivery).toLocaleDateString()}
              </p>
            )}
          </div>
        )}

        {/* Tracking Timeline */}
        <div className="space-y-4">
          <h4 className="font-medium">Tracking History</h4>
          {sortedUpdates.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">No tracking updates available</p>
          ) : (
            <div className="space-y-4">
              {sortedUpdates.map((update, index) => (
                <div key={update.id} className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`p-2 rounded-full border-2 ${
                        index === 0
                          ? "bg-primary border-primary text-primary-foreground"
                          : "bg-muted border-muted-foreground/20 text-muted-foreground"
                      }`}
                    >
                      {getStatusIcon(update.status)}
                    </div>
                    {index < sortedUpdates.length - 1 && <div className="w-0.5 h-8 mt-2 bg-muted-foreground/20" />}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <h5 className="font-medium">{update.description}</h5>
                      {index === 0 && <Badge variant="outline">Latest</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{update.location}</p>
                    <p className="text-xs text-muted-foreground">{new Date(update.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
