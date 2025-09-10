import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createClient as createServiceClient } from "@supabase/supabase-js"
import { products as mockProducts } from "@/lib/data/products"

function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    return null
  }

  return createServiceClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

export async function GET() {
  try {
    console.log("[v0] Starting products API GET request")

    const supabase = await createClient()
    if (!supabase) {
      console.log("[v0] No database connection, using mock data")
      return NextResponse.json({
        success: true,
        products: mockProducts,
        message: "Products loaded from mock data (database not connected)",
      })
    }

    console.log("[v0] Database connection available, trying to fetch from database")
    const { data: products, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[v0] Database error, falling back to mock data:", error)
      return NextResponse.json({
        success: true,
        products: mockProducts,
        message: "Products loaded from mock data (database error)",
      })
    }

    console.log("[v0] Successfully loaded products from database:", products?.length || 0)
    return NextResponse.json({
      success: true,
      products: products || [],
      message: "Products fetched successfully from database",
    })
  } catch (error) {
    console.error("[v0] API error, falling back to mock data:", error)
    return NextResponse.json({
      success: true,
      products: mockProducts,
      message: "Products loaded from mock data (API error)",
    })
  }
}

export async function POST(request: NextRequest) {
  try {
    const productData = await request.json()

    // Validate required fields
    if (!productData.name || !productData.price || !productData.category) {
      return NextResponse.json({ error: "Name, price, and category are required" }, { status: 400 })
    }

    const supabase = createAdminClient()
    if (!supabase) {
      return NextResponse.json({ error: "Database connection not available" }, { status: 500 })
    }

    const newProductData = {
      name: productData.name,
      description: productData.description || "",
      price: Number.parseFloat(productData.price),
      category: productData.category,
      brand: productData.brand || "",
      stock_quantity: Number.parseInt(productData.stock) || 0,
      image_url: productData.image_url || "",
      badge: productData.badge || "",
    }

    const { data: newProduct, error } = await supabase.from("products").insert([newProductData]).select().single()

    if (error) {
      console.error("[v0] Error creating product:", error)
      return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
    }

    return NextResponse.json({
      message: "Product created successfully",
      product: newProduct,
    })
  } catch (error) {
    console.error("[v0] Error creating product:", error)
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
