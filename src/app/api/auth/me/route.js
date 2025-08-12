import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { supabase } from '../../../../lib/supabase'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here'

export async function GET(request) {
  try {
    // Get token from cookie
    const token = request.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'No authentication token found' },
        { status: 401 }
      )
    }

    // Verify and decode token
    const decoded = jwt.verify(token, JWT_SECRET)
    
    // ✅ FIXED: Get current user data from database without is_active filter
    // Because we want to show user data even if they were marked inactive
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', decoded.userId)
      .single()

    if (error || !user) {
      console.error('User not found:', error)
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      )
    }

    // ✅ ADDITIONAL CHECK: If user exists but is inactive, we can still show their data
    // but we might want to update their status to active since they have a valid token
    if (!user.is_active) {
      console.log('User was inactive, updating to active status')
      
      // Update user to active status since they have a valid token
      const { error: updateError } = await supabase
        .from('users')
        .update({
          is_active: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id)

      if (updateError) {
        console.error('Error updating user status to active:', updateError)
      } else {
        // Update local user object
        user.is_active = true
      }
    }

    // Return user data (without password)
    const { password, ...userWithoutPassword } = user

    return NextResponse.json(
      {
        success: true,
        user: userWithoutPassword
      },
      { status: 200 }
    )

  } catch (error) {
    console.error('Get current user error:', error)
    
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired token' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
