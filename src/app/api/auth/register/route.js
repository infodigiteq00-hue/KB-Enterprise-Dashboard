import { supabase } from '../../../../lib/supabase'
import bcrypt from 'bcryptjs'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { firstName, lastName, email, phone, position, password } = await request.json()

    // Log received data (without password)
    console.log('Registration request received:', {
      firstName,
      lastName,
      email,
      phone,
      position,
      passwordLength: password?.length
    })

    // Basic validation
    if (!firstName || !lastName || !email || !phone || !position || !password) {
      return NextResponse.json(
        { success: false, message: 'All fields are required' },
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

    // Password validation
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters long' },
        { status: 400 }
      )
    }

    // Check if user already exists in users table
    const { data: existingUser, error: checkError } = await supabase
      .from('users')  // Using your table name
      .select('email')
      .eq('email', email.toLowerCase())
      .maybeSingle()

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Database check error:', checkError)
      return NextResponse.json(
        { success: false, message: 'Database error occurred' },
        { status: 500 }
      )
    }

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'User already exists with this email address' },
        { status: 409 }
      )
    }

    // Hash password
    const saltRounds = 12
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    // Insert user into your users table
    const { data: newUser, error: insertError } = await supabase
      .from('users')  // Using your table name
      .insert([
        {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          email: email.toLowerCase().trim(),
          phone_number: phone,
          position: position,
          password: hashedPassword,
          is_active: true,
          created_at: new Date().toISOString()
        }
      ])
      .select('id, first_name, last_name, email, phone_number, position, is_active, created_at')
      .single()

    if (insertError) {
      console.error('Supabase insert error:', insertError)

      if (insertError.code === '23505') {
        return NextResponse.json(
          { success: false, message: 'User already exists with this email address' },
          { status: 409 }
        )
      }

      return NextResponse.json(
        { success: false, message: 'Failed to create user account. Please try again.' },
        { status: 500 }
      )
    }

    console.log('User created successfully:', { id: newUser.id, email: newUser.email })

    // Success response
    return NextResponse.json(
      {
        success: true,
        message: 'User registered successfully!',
        user: {
          id: newUser.id,
          firstName: newUser.first_name,
          lastName: newUser.last_name,
          email: newUser.email,
          phone: newUser.phone_number,
          position: newUser.position,
          isActive: newUser.is_active,
          createdAt: newUser.created_at
        }
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Registration API error:', error)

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