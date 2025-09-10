import { type NextRequest, NextResponse } from "next/server"
import { createUser, storeOTP, sendSMS, generateOTP } from "@/lib/services/auth"

export async function POST(request: NextRequest) {
  try {
    const { name, mobile, password } = await request.json()

    // Validate input
    if (!name || !mobile || !password) {
      return NextResponse.json({ message: "All fields are required" }, { status: 400 })
    }

    const mobileRegex = /^01[3-9]\d{8}$/
    if (!mobileRegex.test(mobile)) {
      return NextResponse.json(
        { message: "Please enter a valid Bangladesh mobile number (01XXXXXXXXX)" },
        { status: 400 },
      )
    }

    // Create user in database
    await createUser(name, mobile, password)

    // Generate and store OTP
    const otp = generateOTP()
    await storeOTP(mobile, otp)

    // Send SMS
    const smsMessage = `আপনার ভেরিফিকেশন কোড: ${otp}। ৫ মিনিটের জন্য বৈধ।`
    await sendSMS(mobile, smsMessage)

    return NextResponse.json({
      message: "Registration successful. OTP sent to your mobile.",
      mobile,
    })
  } catch (error: any) {
    console.error("[v0] Registration error:", error)
    return NextResponse.json(
      {
        message: error.message || "Internal server error",
      },
      { status: 500 },
    )
  }
}
