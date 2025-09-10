"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  Eye,
  Edit,
  Trash2,
  Plus,
  Search,
  Settings,
  LogOut,
} from "lucide-react"
import { Input } from "@/components/ui/input"

export default function AdminDashboard() {
  const [searchTerm, setSearchTerm] = useState("")
  const [products, setProducts] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const adminUser = localStorage.getItem("adminUser")
    if (!adminUser) {
      window.location.href = "/admin/login"
      return
    }

    console.log("[v0] Admin dashboard mounted, loading products")
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      console.log("[v0] Starting fetchProducts")
      setError(null)
      setIsLoading(true)

      const response = await fetch("/api/admin/products")
      console.log("[v0] Response status:", response.status)

      const data = await response.json()
      console.log("[v0] API response:", data)

      if (data.success && data.products) {
        console.log("[v0] Products loaded:", data.products.length)
        setProducts(data.products)
      } else {
        console.error("[v0] API error:", data.message)
        setError(data.message || "Failed to load products")
        setProducts([])
      }
    } catch (error) {
      console.error("[v0] Network error:", error)
      setError("Network connection failed")
      setProducts([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm("আপনি কি নিশ্চিত এই পণ্যটি মুছতে চান?")) {
      return
    }

    try {
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        alert("পণ্য সফলভাবে মুছে ফেলা হয়েছে")
        fetchProducts()
      } else {
        alert("পণ্য মুছতে ব্যর্থ")
      }
    } catch (error) {
      console.error("[v0] Delete error:", error)
      alert("পণ্য মুছতে ব্যর্থ")
    }
  }

  const dashboardStats = {
    totalRevenue: 45678.9,
    totalOrders: 1234,
    totalProducts: products.length,
    totalUsers: 2890,
  }

  const filteredProducts = products.filter(
    (product) =>
      product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product?.category?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusColor = (status: string | boolean) => {
    if (status === true || status === "সক্রিয়") return "bg-green-100 text-green-800"
    if (status === false || status === "নিষ্ক্রিয়") return "bg-red-100 text-red-800"
    return "bg-gray-100 text-gray-800"
  }

  const getProductStatus = (product: any) => {
    if (product?.stock_quantity === 0) return "স্টক শেষ"
    return "সক্রিয়"
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8 max-w-md">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Admin Dashboard Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <div className="space-y-2 mb-4">
            <p className="text-sm text-gray-500">সমাধানের উপায়:</p>
            <p className="text-sm text-gray-500">১. পেজ রিফ্রেশ করুন</p>
            <p className="text-sm text-gray-500">২. ইন্টারনেট কানেকশন চেক করুন</p>
            <p className="text-sm text-gray-500">৩. আবার লগইন করুন</p>
          </div>
          <div className="space-x-2">
            <Button onClick={() => window.location.reload()} className="bg-amber-600 hover:bg-amber-700">
              পেজ রিফ্রেশ করুন
            </Button>
            <Button onClick={() => (window.location.href = "/admin/login")} variant="outline">
              আবার লগইন করুন
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-xl font-bold text-amber-600">
                FMOSWEB অ্যাডমিন
              </Link>
              <Badge className="bg-amber-100 text-amber-800">ড্যাশবোর্ড</Badge>
            </div>

            <div className="flex items-center space-x-4">
              <Link href="/admin/settings">
                <Button variant="ghost" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  সেটিংস
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-600 hover:text-red-700"
                onClick={() => {
                  localStorage.removeItem("adminUser")
                  window.location.href = "/admin/login"
                }}
              >
                <LogOut className="h-4 w-4 mr-2" />
                লগআউট
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">মোট আয়</p>
                  <p className="text-2xl font-bold text-gray-900">৳{dashboardStats.totalRevenue.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">মোট অর্ডার</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalOrders.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <ShoppingCart className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">মোট পণ্য</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalProducts}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Package className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">মোট ব্যবহারকারী</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalUsers.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-amber-100 rounded-full">
                  <Users className="h-6 w-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Products Management */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>পণ্য ব্যবস্থাপনা</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="পণ্য খুঁজুন..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              <Link href="/admin/products/add">
                <Button className="bg-amber-600 hover:bg-amber-700">
                  <Plus className="h-4 w-4 mr-2" />
                  পণ্য যোগ করুন
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p>পণ্য লোড হচ্ছে...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={product.image_url || "/placeholder.svg"}
                          alt={product.name || "Product"}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-balance">{product.name || "Unknown Product"}</p>
                        <p className="text-sm text-gray-600">{product.category || "Uncategorized"}</p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="font-bold">৳{product.price || 0}</span>
                          <span className="text-sm text-gray-600">স্টক: {product.stock_quantity || 0}</span>
                          <Badge className={getStatusColor(getProductStatus(product))}>
                            {getProductStatus(product)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {filteredProducts.length === 0 && !isLoading && (
                  <div className="text-center py-8">
                    <p className="text-gray-500">কোন পণ্য পাওয়া যায়নি</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
