import { supabase } from '../../../../lib/supabase'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { NextResponse } from 'next/server'

// JWT Secret (add this to your environment variables)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here'

export async function POST(request) {
  try {
    const { email, password, rememberMe } = await request.json()

    // Log received data (without password)
    console.log('Login request received:', {
      email,
      passwordLength: password?.length,
      rememberMe
    })

    // Basic validation
    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address' },
        { status: 400 }
      )
    }

    // Find user in database - ✅ FIXED: Don't filter by is_active here
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase())
      .single()

    if (fetchError || !user) {
      console.log('User not found:', email)
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      console.log('Invalid password for user:', email)
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Create JWT token
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      position: user.position
    }

    // Token expiry: 24 hours or 7 days if remember me
    const expiresIn = rememberMe ? '7d' : '24h'
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn })

    // ✅ FIXED: Update user status to active and last login time
    const { error: updateError } = await supabase
      .from('users')
      .update({
        is_active: true,  // ✅ Set user as active on login
        last_login: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)

    if (updateError) {
      console.error('Error updating user login status:', updateError)
      // Don't fail login if update fails, just log the error
    }

    console.log('User logged in successfully:', { id: user.id, email: user.email })

    // Create response with token in httpOnly cookie
    const response = NextResponse.json(
      {
        success: true,
        message: 'Login successful!',
        user: {
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          email: user.email,
          phone: user.phone_number,
          position: user.position,
          isActive: true  // ✅ Always true after successful login
        }
      },
      { status: 200 }
    )

    // Set httpOnly cookie for security
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000, // 7 days or 24 hours
      path: '/'
    })

    return response

  } catch (error) {
    console.error('Login API error:', error)

    if (error.message.includes('JSON')) {
      return NextResponse.json(
        { success: false, message: 'Invalid request data' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, message: 'Internal server error. Please try again.' },
      { status: 500 }
    )
  }
}

export async function OPTIONS(request) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
