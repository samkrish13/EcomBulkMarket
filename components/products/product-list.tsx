"use client"
import { useState, useMemo } from "react"
import { ProductCard } from "./product-card"
import { ProductFiltersComponent, type ProductFilters } from "./product-filters"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Grid, List, SortAsc } from "lucide-react"
import type { Product } from "@/lib/types"

interface ProductListProps {
  products: Product[]
  onEditProduct?: (product: Product) => void
  showFilters?: boolean
  showActions?: boolean
}

type SortOption = "name" | "price-low" | "price-high" | "quantity" | "harvest-date"

export function ProductList({ products, onEditProduct, showFilters = true, showActions = true }: ProductListProps) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [sortBy, setSortBy] = useState<SortOption>("name")
  const [filters, setFilters] = useState<ProductFilters>({
    search: "",
    category: "all",
    priceRange: [0, 1000],
    freshness: "all",
    grade: "all",
    location: "",
    minQuantity: 0,
  })

  const filteredAndSortedProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      // Search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase()
        if (
          !product.name.toLowerCase().includes(searchTerm) &&
          !product.description.toLowerCase().includes(searchTerm) &&
          !product.location.toLowerCase().includes(searchTerm)
        ) {
          return false
        }
      }

      // Category filter
      if (filters.category !== "all" && product.category !== filters.category) {
        return false
      }

      // Price range filter
      if (product.pricePerKg < filters.priceRange[0] || product.pricePerKg > filters.priceRange[1]) {
        return false
      }

      // Freshness filter
      if (filters.freshness !== "all" && product.freshness !== filters.freshness) {
        return false
      }

      // Grade filter
      if (filters.grade !== "all" && product.grade !== filters.grade) {
        return false
      }

      // Location filter
      if (filters.location && !product.location.toLowerCase().includes(filters.location.toLowerCase())) {
        return false
      }

      // Minimum quantity filter
      if (filters.minQuantity > 0 && product.availableQuantityKg < filters.minQuantity) {
        return false
      }

      return true
    })

    // Sort products
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "price-low":
          return a.pricePerKg - b.pricePerKg
        case "price-high":
          return b.pricePerKg - a.pricePerKg
        case "quantity":
          return b.availableQuantityKg - a.availableQuantityKg
        case "harvest-date":
          if (!a.harvestDate && !b.harvestDate) return 0
          if (!a.harvestDate) return 1
          if (!b.harvestDate) return -1
          return new Date(b.harvestDate).getTime() - new Date(a.harvestDate).getTime()
        default:
          return 0
      }
    })

    return filtered
  }, [products, filters, sortBy])

  const clearFilters = () => {
    setFilters({
      search: "",
      category: "all",
      priceRange: [0, 1000],
      freshness: "all",
      grade: "all",
      location: "",
      minQuantity: 0,
    })
  }

  return (
    <div className="space-y-6">
      {showFilters && (
        <ProductFiltersComponent filters={filters} onFiltersChange={setFilters} onClearFilters={clearFilters} />
      )}

      {/* Results header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <p className="text-sm text-muted-foreground">
            {filteredAndSortedProducts.length} product{filteredAndSortedProducts.length !== 1 ? "s" : ""} found
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Sort dropdown */}
          <div className="flex items-center gap-2">
            <SortAsc className="h-4 w-4 text-muted-foreground" />
            <Select value={sortBy} onValueChange={(value: SortOption) => setSortBy(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name A-Z</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="quantity">Available Quantity</SelectItem>
                <SelectItem value="harvest-date">Recently Harvested</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center border rounded-lg">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="rounded-r-none"
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="rounded-l-none"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Products grid/list */}
      {filteredAndSortedProducts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No products found matching your criteria.</p>
          <Button variant="outline" onClick={clearFilters} className="mt-4 bg-transparent">
            Clear Filters
          </Button>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-4"
          }
        >
          {filteredAndSortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} onEdit={onEditProduct} showActions={showActions} />
          ))}
        </div>
      )}
    </div>
  )
}
