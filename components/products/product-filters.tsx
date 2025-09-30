"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X, Search, Filter } from "lucide-react"

export interface ProductFilters {
  search: string
  category: "all" | "fruits" | "vegetables"
  priceRange: [number, number]
  freshness: "all" | "A" | "B" | "C"
  grade: "all" | "Premium" | "Standard" | "Economy"
  location: string
  minQuantity: number
}

interface ProductFiltersProps {
  filters: ProductFilters
  onFiltersChange: (filters: ProductFilters) => void
  onClearFilters: () => void
}

export function ProductFiltersComponent({ filters, onFiltersChange, onClearFilters }: ProductFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleFilterChange = (key: keyof ProductFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const activeFiltersCount = Object.entries(filters).filter(([key, value]) => {
    if (key === "search") return value !== ""
    if (key === "category") return value !== "all"
    if (key === "priceRange") return value[0] > 0 || value[1] < 1000
    if (key === "freshness") return value !== "all"
    if (key === "grade") return value !== "all"
    if (key === "location") return value !== ""
    if (key === "minQuantity") return value > 0
    return false
  }).length

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            <CardTitle className="text-lg">Filters</CardTitle>
            {activeFiltersCount > 0 && <Badge variant="secondary">{activeFiltersCount}</Badge>}
          </div>
          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={onClearFilters}>
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)}>
              {isExpanded ? "Less" : "More"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search - Always visible */}
        <div className="space-y-2">
          <Label htmlFor="search">Search Products</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Search by name, description..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Category - Always visible */}
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select
            value={filters.category}
            onValueChange={(value: "all" | "fruits" | "vegetables") => handleFilterChange("category", value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="vegetables">Vegetables</SelectItem>
              <SelectItem value="fruits">Fruits</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Expanded filters */}
        {isExpanded && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="freshness">Freshness Grade</Label>
                <Select
                  value={filters.freshness}
                  onValueChange={(value: "all" | "A" | "B" | "C") => handleFilterChange("freshness", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Grades</SelectItem>
                    <SelectItem value="A">Grade A (Excellent)</SelectItem>
                    <SelectItem value="B">Grade B (Good)</SelectItem>
                    <SelectItem value="C">Grade C (Fair)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="grade">Quality Grade</Label>
                <Select
                  value={filters.grade}
                  onValueChange={(value: "all" | "Premium" | "Standard" | "Economy") =>
                    handleFilterChange("grade", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Qualities</SelectItem>
                    <SelectItem value="Premium">Premium</SelectItem>
                    <SelectItem value="Standard">Standard</SelectItem>
                    <SelectItem value="Economy">Economy</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minPrice">Min Price (₹/kg)</Label>
                <Input
                  id="minPrice"
                  type="number"
                  min="0"
                  value={filters.priceRange[0]}
                  onChange={(e) =>
                    handleFilterChange("priceRange", [Number.parseInt(e.target.value) || 0, filters.priceRange[1]])
                  }
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxPrice">Max Price (₹/kg)</Label>
                <Input
                  id="maxPrice"
                  type="number"
                  min="0"
                  value={filters.priceRange[1] === 1000 ? "" : filters.priceRange[1]}
                  onChange={(e) =>
                    handleFilterChange("priceRange", [filters.priceRange[0], Number.parseInt(e.target.value) || 1000])
                  }
                  placeholder="No limit"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={filters.location}
                  onChange={(e) => handleFilterChange("location", e.target.value)}
                  placeholder="e.g., Punjab, Delhi"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minQuantity">Min Available (kg)</Label>
                <Input
                  id="minQuantity"
                  type="number"
                  min="0"
                  value={filters.minQuantity || ""}
                  onChange={(e) => handleFilterChange("minQuantity", Number.parseInt(e.target.value) || 0)}
                  placeholder="0"
                />
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
