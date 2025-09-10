import { createClient } from "@/lib/supabase/server"

export interface User {
  id: string
  name: string
  mobile: string
  verified: boolean
  created_at: string
  verified_at?: string
}

export interface OTPRecord {
  mobile: string
  otp: string
  expires_at: string
  verified: boolean
  created_at: string
}

// Server-side auth operations
export async function createUser(name: string, mobile: string, password: string) {
  const supabase = await createClient()

  if (!supabase) {
    throw new Error("Database connection not available")
  }

  // Check if user already exists
  const { data: existingUser } = await supabase.from("users").select("mobile").eq("mobile", mobile).single()

  if (existingUser) {
    throw new Error("Mobile number already registered")
  }

  // Create user
  const { data, error } = await supabase
    .from("users")
    .insert({
      name,
      mobile,
      password, // In production, hash this
      verified: false,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function storeOTP(mobile: string, otp: string) {
  const supabase = await createClient()

  if (!supabase) {
    throw new Error("Database connection not available")
  }

  // Delete any existing OTP for this mobile
  await supabase.from("otp_codes").delete().eq("mobile", mobile)

  // Store new OTP
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString() // 5 minutes

  const { data, error } = await supabase
    .from("otp_codes")
    .insert({
      mobile,
      otp,
      expires_at: expiresAt,
      verified: false,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function verifyOTP(mobile: string, otp: string) {
  const supabase = await createClient()

  if (!supabase) {
    throw new Error("Database connection not available")
  }

  // Get OTP record
  const { data: otpRecord, error: otpError } = await supabase
    .from("otp_codes")
    .select("*")
    .eq("mobile", mobile)
    .eq("verified", false)
    .single()

  if (otpError || !otpRecord) {
    throw new Error("No OTP found for this mobile number")
  }

  // Check if expired
  if (new Date() > new Date(otpRecord.expires_at)) {
    // Clean up expired OTP
    await supabase.from("otp_codes").delete().eq("mobile", mobile)

    throw new Error("OTP has expired. Please request a new one.")
  }

  // Verify OTP
  if (otpRecord.otp !== otp) {
    throw new Error("Invalid OTP")
  }

  // Mark user as verified
  const { data: user, error: userError } = await supabase
    .from("users")
    .update({
      verified: true,
      verified_at: new Date().toISOString(),
    })
    .eq("mobile", mobile)
    .select()
    .single()

  if (userError) throw userError

  // Mark OTP as used and delete
  await supabase.from("otp_codes").delete().eq("mobile", mobile)

  return user
}

export async function loginUser(mobile: string, password: string) {
  const supabase = await createClient()

  if (!supabase) {
    throw new Error("Database connection not available")
  }

  const { data: user, error } = await supabase
    .from("users")
    .select("*")
    .eq("mobile", mobile)
    .eq("verified", true)
    .single()

  if (error || !user) {
    throw new Error("Invalid mobile number or password")
  }

  // Verify password (in production, compare hashed passwords)
  if (user.password !== password) {
    throw new Error("Invalid mobile number or password")
  }

  return {
    id: user.id,
    name: user.name,
    mobile: user.mobile,
    verified: user.verified,
  }
}

// SMS sending function - replace with real SMS provider
export async function sendSMS(mobile: string, message: string) {
  console.log(`[v0] SMS to ${mobile}: ${message}`)

  // For Bangladesh, you can integrate with:
  // - SSL Wireless: https://sslwireless.com/
  // - Grameenphone SMS API
  // - Robi SMS API
  // - MSG91: https://msg91.com/
  // - Twilio: https://www.twilio.com/docs/sms

  // Example integration with SSL Wireless (Bangladesh):
  /*
  const response = await fetch('https://smsplus.sslwireless.com/api/v3/send-sms', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.SSL_SMS_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      api_token: process.env.SSL_SMS_API_TOKEN,
      sid: process.env.SSL_SMS_SID,
      msisdn: mobile,
      sms: message,
      csms_id: Date.now().toString()
    })
  })
  
  if (!response.ok) {
    throw new Error('Failed to send SMS')
  }
  */

  return true
}

export function generateOTP(): string {
  return Math.floor(1000 + Math.random() * 9000).toString()
}
