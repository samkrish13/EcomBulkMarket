"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, Package, Truck, MapPin } from "lucide-react"
import type { Order } from "@/lib/types"

interface OrderStatusTimelineProps {
  order: Order
}

export function OrderStatusTimeline({ order }: OrderStatusTimelineProps) {
  const statusSteps = [
    {
      status: "pending" as const,
      label: "Order Placed",
      description: "Order received and pending confirmation",
      icon: Clock,
    },
    {
      status: "confirmed" as const,
      label: "Confirmed",
      description: "Order confirmed by vendor",
      icon: CheckCircle,
    },
    {
      status: "packed" as const,
      label: "Packed",
      description: "Order packed and ready for shipping",
      icon: Package,
    },
    {
      status: "shipped" as const,
      label: "Shipped",
      description: "Order shipped and in transit",
      icon: Truck,
    },
    {
      status: "delivered" as const,
      label: "Delivered",
      description: "Order delivered successfully",
      icon: MapPin,
    },
  ]

  const getCurrentStepIndex = () => {
    return statusSteps.findIndex((step) => step.status === order.status)
  }

  const currentStepIndex = getCurrentStepIndex()
  const isCancelled = order.status === "cancelled"

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Order Timeline
          {isCancelled && <Badge variant="destructive">Cancelled</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {statusSteps.map((step, index) => {
            const isCompleted = index <= currentStepIndex && !isCancelled
            const isCurrent = index === currentStepIndex && !isCancelled
            const isPending = index > currentStepIndex || isCancelled

            return (
              <div key={step.status} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`p-2 rounded-full border-2 ${
                      isCompleted
                        ? "bg-primary border-primary text-primary-foreground"
                        : isCurrent
                          ? "bg-primary/10 border-primary text-primary"
                          : "bg-muted border-muted-foreground/20 text-muted-foreground"
                    }`}
                  >
                    <step.icon className="h-4 w-4" />
                  </div>
                  {index < statusSteps.length - 1 && (
                    <div className={`w-0.5 h-8 mt-2 ${isCompleted ? "bg-primary" : "bg-muted-foreground/20"}`} />
                  )}
                </div>
                <div className="flex-1 pb-8">
                  <div className="flex items-center gap-2 mb-1">
                    <h4
                      className={`font-medium ${
                        isCompleted ? "text-foreground" : isCurrent ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {step.label}
                    </h4>
                    {isCurrent && <Badge variant="outline">Current</Badge>}
                    {isCompleted && index < currentStepIndex && <Badge variant="secondary">Completed</Badge>}
                  </div>
                  <p
                    className={`text-sm ${
                      isCompleted || isCurrent ? "text-muted-foreground" : "text-muted-foreground/60"
                    }`}
                  >
                    {step.description}
                  </p>
                  {isCurrent && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Updated {new Date(order.updatedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
