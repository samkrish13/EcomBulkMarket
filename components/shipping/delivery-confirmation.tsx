"use client"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Star, Camera, AlertTriangle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { Order } from "@/lib/types"

interface DeliveryConfirmationProps {
  order: Order
  onConfirmDelivery: (orderId: string, feedback: string, rating: number) => void
}

export function DeliveryConfirmation({ order, onConfirmDelivery }: DeliveryConfirmationProps) {
  const [feedback, setFeedback] = useState("")
  const [rating, setRating] = useState(5)
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()

  const handleConfirmDelivery = async () => {
    setSubmitting(true)
    try {
      await onConfirmDelivery(order.id, feedback, rating)
      toast({
        title: "Delivery confirmed",
        description: "Thank you for your feedback!",
      })
    } catch (error) {
      toast({
        title: "Confirmation failed",
        description: "Please try again",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleReportIssue = () => {
    // In a real app, this would open a dispute/issue reporting form
    console.log("[v0] Reporting delivery issue for order:", order.id)
    toast({
      title: "Issue reported",
      description: "Our support team will contact you shortly",
    })
  }

  if (order.status === "delivered") {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <CheckCircle className="h-5 w-5" />
            Delivery Confirmed
          </CardTitle>
          <CardDescription className="text-green-700">
            This order has been successfully delivered and confirmed
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (order.status !== "shipped") {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          Confirm Delivery
        </CardTitle>
        <CardDescription>Has your order been delivered? Please confirm and provide feedback</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Order Summary */}
        <div className="p-3 bg-muted/50 rounded-lg">
          <h4 className="font-medium mb-2">Order Summary</h4>
          <div className="space-y-1 text-sm">
            <p>
              <span className="font-medium">Order ID:</span> #{order.id.slice(-6)}
            </p>
            <p>
              <span className="font-medium">Items:</span> {order.products.length} product
              {order.products.length !== 1 ? "s" : ""}
            </p>
            <p>
              <span className="font-medium">Total Amount:</span> ₹{order.totalAmount.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Rating */}
        <div className="space-y-2">
          <Label>Rate your delivery experience</Label>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`p-1 rounded ${
                  star <= rating ? "text-yellow-500" : "text-muted-foreground hover:text-yellow-400"
                }`}
              >
                <Star className={`h-5 w-5 ${star <= rating ? "fill-current" : ""}`} />
              </button>
            ))}
            <span className="ml-2 text-sm text-muted-foreground">
              {rating} star{rating !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Feedback */}
        <div className="space-y-2">
          <Label htmlFor="feedback">Delivery feedback (optional)</Label>
          <Textarea
            id="feedback"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="How was the delivery? Any comments about product quality, packaging, or delivery time?"
            rows={3}
          />
        </div>

        {/* Quality Check */}
        <div className="p-3 border rounded-lg">
          <h5 className="font-medium mb-2 flex items-center gap-2">
            <Camera className="h-4 w-4" />
            Quality Check
          </h5>
          <p className="text-sm text-muted-foreground mb-3">
            Please verify the quality and quantity of delivered products before confirming
          </p>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              Check freshness grade
            </Badge>
            <Badge variant="outline" className="text-xs">
              Verify quantity
            </Badge>
            <Badge variant="outline" className="text-xs">
              Inspect packaging
            </Badge>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button onClick={handleConfirmDelivery} disabled={submitting} className="flex-1">
            {submitting ? "Confirming..." : "Confirm Delivery"}
          </Button>
          <Button variant="outline" onClick={handleReportIssue} className="flex items-center gap-2 bg-transparent">
            <AlertTriangle className="h-4 w-4" />
            Report Issue
          </Button>
        </div>

        {/* Note */}
        <p className="text-xs text-muted-foreground">
          By confirming delivery, you acknowledge that you have received the order in satisfactory condition. You can
          still report issues within 24 hours of confirmation.
        </p>
      </CardContent>
    </Card>
  )
}
