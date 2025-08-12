// import { NextResponse } from 'next/server'
// import jwt from 'jsonwebtoken'

// const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here'

// // Protected routes that require authentication
// const protectedRoutes = ['/']

// // Public routes that don't require authentication
// const publicRoutes = ['/', '/login', '/signup']

// export function middleware(request) {
//   const { pathname } = request.nextUrl

//   // Skip middleware for API routes (except protected ones), static files, and favicon
//   if (
//     pathname.startsWith('/api') ||
//     pathname.startsWith('/_next') ||
//     pathname.startsWith('/static') ||
//     pathname === '/favicon.ico'
//   ) {
//     return NextResponse.next()
//   }

//   // Get token from cookie
//   const token = request.cookies.get('auth-token')?.value

//   // Check if route is protected
//   const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
//   const isPublicRoute = publicRoutes.includes(pathname)

//   if (isProtectedRoute) {
//     // Protected route - check if user is authenticated
//     if (!token) {
//       // No token, redirect to login
//       console.log('No token found, redirecting to login')
//       return NextResponse.redirect(new URL('/login', request.url))
//     }

//     try {
//       // Verify token
//       const decoded = jwt.verify(token, JWT_SECRET)
//       console.log('Token verified for user:', decoded.email)

//       // Add user info to request headers for API routes
//       const requestHeaders = new Headers(request.headers)
//       requestHeaders.set('user-id', decoded.userId)
//       requestHeaders.set('user-email', decoded.email)

//       return NextResponse.next({
//         request: {
//           headers: requestHeaders,
//         },
//       })
//     } catch (error) {
//       // Invalid token, redirect to login
//       console.log('Invalid token, redirecting to login:', error.message)
//       const response = NextResponse.redirect(new URL('/login', request.url))
      
//       // Clear invalid token
//       response.cookies.set('auth-token', '', {
//         httpOnly: true,
//         secure: process.env.NODE_ENV === 'production',
//         sameSite: 'lax',
//         maxAge: 0,
//         path: '/'
//       })
      
//       return response
//     }
//   }

//   if (isPublicRoute && token) {
//     // User is authenticated but trying to access public route (login/signup)
//     try {
//       // Verify token is still valid
//       jwt.verify(token, JWT_SECRET)
//       // Redirect authenticated user to dashboard
//       console.log('Authenticated user accessing public route, redirecting to dashboard')
//       return NextResponse.redirect(new URL('/', request.url))
//     } catch (error) {
//       // Token is invalid, let them access public route
//       console.log('Invalid token on public route, allowing access')
//     }
//   }

//   return NextResponse.next()
// }

// export const config = {
//   matcher: [
//     /*
//      * Match all request paths except for the ones starting with:
//      * - api (API routes)
//      * - _next/static (static files)
//      * - _next/image (image optimization files)
//      * - favicon.ico (favicon file)
//      */
//     '/((?!api|_next/static|_next/image|favicon.ico).*)',
//   ]
// }

import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here'

// Protected routes that require authentication
const protectedRoutes = ['/']

// Public routes that don't require authentication
const publicRoutes = ['/login', '/signup']

export function middleware(request) {
  const { pathname } = request.nextUrl

  // Skip middleware for API routes, static files, and favicon
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next()
  }

  // Get token from cookie
  const token = request.cookies.get('auth-token')?.value

  // Check if route is protected
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname === route || pathname.startsWith(route + '/')
  )
  const isPublicRoute = publicRoutes.includes(pathname)

  if (isProtectedRoute) {
    // Protected route - check if user is authenticated
    if (!token) {
      // No token, redirect to login
      console.log('No token found, redirecting to login')
      return NextResponse.redirect(new URL('/login', request.url))
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, JWT_SECRET)
      console.log('Token verified for user:', decoded.email)
      
      // Add user info to request headers for API routes
      const requestHeaders = new Headers(request.headers)
      requestHeaders.set('user-id', decoded.userId)
      requestHeaders.set('user-email', decoded.email)
      
      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      })
    } catch (error) {
      // Invalid token, redirect to login
      console.log('Invalid token, redirecting to login:', error.message)
      const response = NextResponse.redirect(new URL('/login', request.url))
      
      // Clear invalid token
      response.cookies.set('auth-token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 0,
        path: '/'
      })
      
      return response
    }
  }

  if (isPublicRoute && token) {
    // User is authenticated but trying to access public route (login/signup)
    try {
      // Verify token is still valid
      jwt.verify(token, JWT_SECRET)
      // Redirect authenticated user to dashboard
      console.log('Authenticated user accessing public route, redirecting to dashboard')
      return NextResponse.redirect(new URL('/', request.url))
    } catch (error) {
      // Token is invalid, let them access public route
      console.log('Invalid token on public route, allowing access')
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
