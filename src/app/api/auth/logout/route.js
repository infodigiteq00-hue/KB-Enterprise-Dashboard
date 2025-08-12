// import { NextResponse } from 'next/server'

// export async function POST(request) {
//   try {
//     console.log('Logout request received')

//     // Create response
//     const response = NextResponse.json(
//       {
//         success: true,
//         message: 'Logged out successfully!'
//       },
//       { status: 200 }
//     )

//     // Clear the auth token cookie
//     response.cookies.set('auth-token', '', {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === 'production',
//       sameSite: 'lax',
//       maxAge: 0, // Expire immediately
//       path: '/'
//     })

//     return response

//   } catch (error) {
//     console.error('Logout API error:', error)
//     return NextResponse.json(
//       { success: false, message: 'Logout failed. Please try again.' },
//       { status: 500 }
//     )
//   }
// }

// export async function OPTIONS(request) {
//   return new NextResponse(null, {
//     status: 200,
//     headers: {
//       'Access-Control-Allow-Origin': '*',
//       'Access-Control-Allow-Methods': 'POST, OPTIONS',
//       'Access-Control-Allow-Headers': 'Content-Type',
//     },
//   })
// }

import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { supabase } from '../../../../lib/supabase'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here'

export async function POST(request) {
  try {
    console.log('Logout request received')
    
    // Get token from cookie to identify user
    const token = request.cookies.get('auth-token')?.value
    
    if (token) {
      try {
        // Decode token to get user ID
        const decoded = jwt.verify(token, JWT_SECRET)
        
        // ✅ FIXED: Update user status to inactive in database
        const { error: updateError } = await supabase
          .from('users')
          .update({
            is_active: false,
            updated_at: new Date().toISOString()
          })
          .eq('id', decoded.userId)

        if (updateError) {
          console.error('Error updating user status:', updateError)
        } else {
          console.log('User status updated to inactive for user:', decoded.userId)
        }
      } catch (tokenError) {
        console.error('Token verification error during logout:', tokenError)
        // Continue with logout even if token is invalid
      }
    }

    // Create response
    const response = NextResponse.json(
      {
        success: true,
        message: 'Logged out successfully!'
      },
      { status: 200 }
    )

    // Clear the auth token cookie
    response.cookies.set('auth-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0, // Expire immediately
      path: '/'
    })

    return response

  } catch (error) {
    console.error('Logout API error:', error)
    return NextResponse.json(
      { success: false, message: 'Logout failed. Please try again.' },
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
