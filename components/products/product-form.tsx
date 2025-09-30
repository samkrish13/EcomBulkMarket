"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import type { Product } from "@/lib/types"

interface ProductFormProps {
  product?: Product
  onSubmit: (productData: Omit<Product, "id" | "createdAt" | "updatedAt">) => void
  onCancel: () => void
}

export function ProductForm({ product, onSubmit, onCancel }: ProductFormProps) {
  const [formData, setFormData] = useState({
    name: product?.name || "",
    category: product?.category || ("vegetables" as "fruits" | "vegetables"),
    description: product?.description || "",
    pricePerKg: product?.pricePerKg || 0,
    minimumOrderKg: product?.minimumOrderKg || 0,
    availableQuantityKg: product?.availableQuantityKg || 0,
    unit: product?.unit || ("kg" as "kg" | "tonnes"),
    freshness: product?.freshness || ("A" as "A" | "B" | "C"),
    grade: product?.grade || ("Premium" as "Premium" | "Standard" | "Economy"),
    harvestDate: product?.harvestDate || "",
    expiryDate: product?.expiryDate || "",
    location: product?.location || "",
  })

  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.description || !formData.location) {
      toast({
        title: "Missing required fields",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    if (formData.pricePerKg <= 0 || formData.minimumOrderKg <= 0 || formData.availableQuantityKg <= 0) {
      toast({
        title: "Invalid values",
        description: "Price, minimum order, and available quantity must be greater than 0",
        variant: "destructive",
      })
      return
    }

    onSubmit({
      vendorId: product?.vendorId || "",
      name: formData.name,
      category: formData.category,
      description: formData.description,
      pricePerKg: formData.pricePerKg,
      minimumOrderKg: formData.minimumOrderKg,
      availableQuantityKg: formData.availableQuantityKg,
      unit: formData.unit,
      freshness: formData.freshness,
      grade: formData.grade,
      images: product?.images || ["/fresh-vegetables.png"],
      harvestDate: formData.harvestDate,
      expiryDate: formData.expiryDate,
      location: formData.location,
      isActive: product?.isActive ?? true,
    })
  }

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{product ? "Edit Product" : "Add New Product"}</CardTitle>
        <CardDescription>
          {product ? "Update your product information" : "List a new product for bulk trading"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="e.g., Fresh Tomatoes"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value: "fruits" | "vegetables") => handleInputChange("category", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vegetables">Vegetables</SelectItem>
                  <SelectItem value="fruits">Fruits</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Describe your product quality, variety, etc."
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="pricePerKg">Price per KG (₹) *</Label>
              <Input
                id="pricePerKg"
                type="number"
                min="0"
                step="0.01"
                value={formData.pricePerKg}
                onChange={(e) => handleInputChange("pricePerKg", Number.parseFloat(e.target.value) || 0)}
                placeholder="45.00"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minimumOrderKg">Minimum Order (KG) *</Label>
              <Input
                id="minimumOrderKg"
                type="number"
                min="1"
                value={formData.minimumOrderKg}
                onChange={(e) => handleInputChange("minimumOrderKg", Number.parseInt(e.target.value) || 0)}
                placeholder="50"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="availableQuantityKg">Available Quantity (KG) *</Label>
              <Input
                id="availableQuantityKg"
                type="number"
                min="1"
                value={formData.availableQuantityKg}
                onChange={(e) => handleInputChange("availableQuantityKg", Number.parseInt(e.target.value) || 0)}
                placeholder="2000"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="freshness">Freshness Grade</Label>
              <Select
                value={formData.freshness}
                onValueChange={(value: "A" | "B" | "C") => handleInputChange("freshness", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Grade A (Excellent)</SelectItem>
                  <SelectItem value="B">Grade B (Good)</SelectItem>
                  <SelectItem value="C">Grade C (Fair)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="grade">Quality Grade</Label>
              <Select
                value={formData.grade}
                onValueChange={(value: "Premium" | "Standard" | "Economy") => handleInputChange("grade", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Premium">Premium</SelectItem>
                  <SelectItem value="Standard">Standard</SelectItem>
                  <SelectItem value="Economy">Economy</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit">Unit</Label>
              <Select
                value={formData.unit}
                onValueChange={(value: "kg" | "tonnes") => handleInputChange("unit", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kg">Kilograms (KG)</SelectItem>
                  <SelectItem value="tonnes">Tonnes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="harvestDate">Harvest Date</Label>
              <Input
                id="harvestDate"
                type="date"
                value={formData.harvestDate}
                onChange={(e) => handleInputChange("harvestDate", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiryDate">Best Before Date</Label>
              <Input
                id="expiryDate"
                type="date"
                value={formData.expiryDate}
                onChange={(e) => handleInputChange("expiryDate", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location *</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => handleInputChange("location", e.target.value)}
              placeholder="e.g., Punjab, India"
              required
            />
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" className="flex-1">
              {product ? "Update Product" : "Add Product"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
