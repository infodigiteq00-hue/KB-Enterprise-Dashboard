// 'use client'

// import React, { useState, useEffect } from 'react'
// import { useRouter } from 'next/navigation'
// import { Factory, Eye, EyeOff, User, Mail, Phone, Briefcase, Lock, AlertCircle, Loader, CheckCircle } from 'lucide-react'
// import Kb_Enterprise from "../../public/Kb_Enterprise.png"
// import Image from 'next/image'

// export default function SignupPage() {
//   const router = useRouter()
//   const [formData, setFormData] = useState({
//     firstName: '',
//     lastName: '',
//     email: '',
//     phone: '',
//     position: '',
//     password: ''
//   })
//   const [showPassword, setShowPassword] = useState(false)
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState('')
//   const [success, setSuccess] = useState(false)

//   const positions = [
//     'Manager',
//     'Supervisor',
//     'Operator',
//     'Quality Control',
//     'Maintenance',
//     'Production Head',
//     'Assistant Manager',
//     'Technician',
//     'Admin',
//     'Other'
//   ]

//   // Check if already authenticated
//   useEffect(() => {
//     // Note: localStorage is not available in this environment
//     // In a real application, you would check authentication here
//     console.log('Checking authentication status...')
//   }, [])

//   const handleInputChange = (e) => {
//     const { name, value } = e.target
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }))
//     // Clear error when user starts typing
//     if (error) setError('')
//     if (success) setSuccess(false)
//   }

//   const validateForm = () => {
//     if (!formData.firstName.trim()) {
//       setError('First name is required')
//       return false
//     }
//     if (!formData.lastName.trim()) {
//       setError('Last name is required')
//       return false
//     }
//     if (!formData.email) {
//       setError('Email is required')
//       return false
//     }
//     if (!formData.email.includes('@')) {
//       setError('Please enter a valid email address')
//       return false
//     }
//     if (!formData.phone) {
//       setError('Phone number is required')
//       return false
//     }
//     if (formData.phone.length < 10) {
//       setError('Please enter a valid phone number')
//       return false
//     }
//     if (!formData.position) {
//       setError('Please select a position')
//       return false
//     }
//     if (!formData.password) {
//       setError('Password is required')
//       return false
//     }
//     if (formData.password.length < 6) {
//       setError('Password must be at least 6 characters')
//       return false
//     }
//     return true
//   }

//   const handleLogin = async () => {
//     if (!validateForm()) return

//     setLoading(true)
//     setError('')
//     setSuccess(false)

//     try {
//       // Supabase registration call
//       const response = await fetch('/api/auth/register', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           firstName: formData.firstName.trim(),
//           lastName: formData.lastName.trim(),
//           email: formData.email.toLowerCase().trim(),
//           phone: formData.phone,
//           position: formData.position,
//           password: formData.password
//         })
//       })

//       const data = await response.json()

//       if (response.ok && data.success) {
//         setSuccess(true)

//         console.log('User registered successfully:', data.user)

//         router.push('/')

//       } else {
//         setError(data.message || 'Registration failed. Please try again.')
//       }

//     } catch (error) {
//       console.error('Registration error:', error)
//       setError('Network error. Please check your connection and try again.')
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleKeyPress = (e) => {
//     if (e.key === 'Enter') {
//       handleLogin()
//     }
//   }

//   // Show redirecting screen
//   if (success) {
//     return (
//       <div className="min-h-screen p-6 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #8B7CF8 0%, #9D8DF1 50%, #C084FC 100%)' }}>
//         <div className="bg-white rounded-2xl shadow-2xl p-12 text-center max-w-md w-full">
//           <div className="mb-6">
//             <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
//               <CheckCircle className="w-8 h-8 text-green-600" />
//             </div>
//             <h2 className="text-2xl font-bold text-gray-900 mb-2">Redirecting...</h2>
//             <p className="text-gray-600">Taking you to your dashboard</p>
//           </div>

//           <div className="flex justify-center items-center space-x-2 text-purple-600">
//             <Loader className="animate-spin h-6 w-6" />
//             <span className="text-lg font-medium">Please wait...</span>
//           </div>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen p-6" style={{ background: 'linear-gradient(135deg, #8B7CF8 0%, #9D8DF1 50%, #C084FC 100%)' }}>
//       <div className="max-w-lg w-full mx-auto space-y-8 flex flex-col justify-center min-h-screen py-8">
//         {/* Header */}
//         <div className="text-center">
//           <div className="flex justify-center items-center mb-4">
//             <Image
//               src={Kb_Enterprise}
//               alt="KB Enterprise Logo"
//               height={85}
//               width={85}
//               className="rounded-lg"
//               priority
//             />
//           </div>
//           <h1 className="text-3xl font-bold text-white">KB Enterprise</h1>
//           <p className="text-white/80 mt-2">Production Management System</p>
//         </div>

//         {/* Login Form */}
//         <div className="bg-white rounded-2xl shadow-2xl p-8">
//           <div className="text-center mb-8">
//             <h2 className="text-2xl font-semibold text-gray-900">Sign In</h2>
//             <p className="text-gray-600 mt-2">Enter your details to access the system</p>
//           </div>

//           {/* Success Message */}
//           {success && (
//             <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2">
//               <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
//               <div className="text-green-700 text-sm">
//                 <p className="font-medium">Registration successful!</p>
//                 <p>Redirecting to your dashboard...</p>
//               </div>
//             </div>
//           )}

//           {/* Error Message */}
//           {error && (
//             <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
//               <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
//               <span className="text-red-700 text-sm">{error}</span>
//             </div>
//           )}

//           <div className="space-y-6">
//             {/* Name Fields Row */}
//             <div className="grid grid-cols-2 gap-4">
//               {/* First Name */}
//               <div>
//                 <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
//                   First Name
//                 </label>
//                 <div className="relative">
//                   <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
//                   <input
//                     id="firstName"
//                     name="firstName"
//                     type="text"
//                     value={formData.firstName}
//                     onChange={handleInputChange}
//                     onKeyPress={handleKeyPress}
//                     className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
//                     placeholder="First name"
//                     disabled={loading || success}
//                   />
//                 </div>
//               </div>

//               {/* Last Name */}
//               <div>
//                 <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
//                   Last Name
//                 </label>
//                 <div className="relative">
//                   <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
//                   <input
//                     id="lastName"
//                     name="lastName"
//                     type="text"
//                     value={formData.lastName}
//                     onChange={handleInputChange}
//                     onKeyPress={handleKeyPress}
//                     className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
//                     placeholder="Last name"
//                     disabled={loading || success}
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Email Field */}
//             <div>
//               <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
//                 Email Address
//               </label>
//               <div className="relative">
//                 <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
//                 <input
//                   id="email"
//                   name="email"
//                   type="email"
//                   value={formData.email}
//                   onChange={handleInputChange}
//                   onKeyPress={handleKeyPress}
//                   className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
//                   placeholder="Enter email address"
//                   disabled={loading || success}
//                 />
//               </div>
//             </div>

//             {/* Phone Field */}
//             <div>
//               <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
//                 Phone Number
//               </label>
//               <div className="relative">
//                 <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
//                 <input
//                   id="phone"
//                   name="phone"
//                   type="tel"
//                   value={formData.phone}
//                   onChange={handleInputChange}
//                   onKeyPress={handleKeyPress}
//                   className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
//                   placeholder="Enter phone number"
//                   disabled={loading || success}
//                 />
//               </div>
//             </div>

//             {/* Position Field */}
//             <div>
//               <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-2">
//                 Position
//               </label>
//               <div className="relative">
//                 <Briefcase className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
//                 <select
//                   id="position"
//                   name="position"
//                   value={formData.position}
//                   onChange={handleInputChange}
//                   className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all appearance-none bg-white"
//                   disabled={loading || success}
//                 >
//                   <option value="">Select position</option>
//                   {positions.map((pos) => (
//                     <option key={pos} value={pos}>{pos}</option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             {/* Password Field */}
//             <div>
//               <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
//                 Password
//               </label>
//               <div className="relative">
//                 <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
//                 <input
//                   id="password"
//                   name="password"
//                   type={showPassword ? 'text' : 'password'}
//                   value={formData.password}
//                   onChange={handleInputChange}
//                   onKeyPress={handleKeyPress}
//                   className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
//                   placeholder="Enter password"
//                   disabled={loading || success}
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors"
//                   disabled={loading || success}
//                 >
//                   {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
//                 </button>
//               </div>
//             </div>

//             {/* Login Button - Wrapped in form for accessibility */}
//             <div role="form">
//               <button
//                 onClick={handleLogin}
//                 disabled={loading || success}
//                 className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 outline-none shadow-lg hover:shadow-xl"
//               >
//                 {loading ? (
//                   <>
//                     <Loader className="animate-spin h-5 w-5 inline mr-2" />
//                     Signing In...
//                   </>
//                 ) : success ? (
//                   <>
//                     <CheckCircle className="h-5 w-5 inline mr-2" />
//                     Registration Complete
//                   </>
//                 ) : (
//                   'Sign In'
//                 )}
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Factory, Eye, EyeOff, User, Mail, Phone, Briefcase, Lock, AlertCircle, Loader, CheckCircle } from 'lucide-react'
import Kb_Enterprise from "../../public/Kb_Enterprise.png"
import Image from 'next/image'

export default function SignupPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    position: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const positions = [
    'Manager',
    'Supervisor',
    'Operator',
    'Quality Control',
    'Maintenance',
    'Production Head',
    'Assistant Manager',
    'Technician',
    'Admin',
    'Other'
  ]

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error when user starts typing
    if (error) setError('')
    if (success) setSuccess(false)
  }

  const validateForm = () => {
    if (!formData.firstName.trim()) {
      setError('First name is required')
      return false
    }
    if (!formData.lastName.trim()) {
      setError('Last name is required')
      return false
    }
    if (!formData.email) {
      setError('Email is required')
      return false
    }
    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address')
      return false
    }
    if (!formData.phone) {
      setError('Phone number is required')
      return false
    }
    if (formData.phone.length < 10) {
      setError('Please enter a valid phone number')
      return false
    }
    if (!formData.position) {
      setError('Please select a position')
      return false
    }
    if (!formData.password) {
      setError('Password is required')
      return false
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      return false
    }
    return true
  }

  const handleSignup = async () => {
    if (!validateForm()) return

    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      // Supabase registration call
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.toLowerCase().trim(),
          phone: formData.phone,
          position: formData.position,
          password: formData.password
        })
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setSuccess(true)
        console.log('User registered successfully:', data.user)

        // Redirect to login page after successful registration
        setTimeout(() => {
          router.push('/login')
        }, 2000)

      } else {
        setError(data.message || 'Registration failed. Please try again.')
      }

    } catch (error) {
      console.error('Registration error:', error)
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSignup()
    }
  }

  const navigateToLogin = () => {
    router.push('/login')
  }

  // Show redirecting screen
  if (success) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #8B7CF8 0%, #9D8DF1 50%, #C084FC 100%)' }}>
        <div className="bg-white rounded-2xl shadow-2xl p-12 text-center max-w-md w-full">
          <div className="mb-6">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Registration Successful!</h2>
            <p className="text-gray-600">Taking you to login page</p>
          </div>

          <div className="flex justify-center items-center space-x-2 text-purple-600">
            <Loader className="animate-spin h-6 w-6" />
            <span className="text-lg font-medium">Please wait...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6" style={{ background: 'linear-gradient(135deg, #8B7CF8 0%, #9D8DF1 50%, #C084FC 100%)' }}>
      <div className="max-w-lg w-full mx-auto space-y-8 flex flex-col justify-center min-h-screen py-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center items-center mb-4">
            <Image
              src={Kb_Enterprise}
              alt="KB Enterprise Logo"
              height={85}
              width={85}
              className="rounded-lg"
              priority
            />
          </div>
          <h1 className="text-3xl font-bold text-white">KB Enterprise</h1>
          <p className="text-white/80 mt-2">Production Management System</p>
        </div>

        {/* Signup Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-gray-900">Create Account</h2>
            <p className="text-gray-600 mt-2">Enter your details to get started</p>
          </div>

          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
              <div className="text-green-700 text-sm">
                <p className="font-medium">Registration successful!</p>
                <p>Redirecting to login page...</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          <div className="space-y-6">
            {/* Name Fields Row */}
            <div className="grid grid-cols-2 gap-4">
              {/* First Name */}
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                  First Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                    placeholder="First name"
                    disabled={loading || success}
                  />
                </div>
              </div>

              {/* Last Name */}
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                    placeholder="Last name"
                    disabled={loading || success}
                  />
                </div>
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter email address"
                  disabled={loading || success}
                />
              </div>
            </div>

            {/* Phone Field */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter phone number"
                  disabled={loading || success}
                />
              </div>
            </div>

            {/* Position Field */}
            <div>
              <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-2">
                Position
              </label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <select
                  id="position"
                  name="position"
                  value={formData.position}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all appearance-none bg-white"
                  disabled={loading || success}
                >
                  <option value="">Select position</option>
                  {positions.map((pos) => (
                    <option key={pos} value={pos}>{pos}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter password"
                  disabled={loading || success}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={loading || success}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Signup Button */}
            <button
              onClick={handleSignup}
              disabled={loading || success}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 outline-none shadow-lg hover:shadow-xl"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin h-5 w-5 inline mr-2" />
                  Creating Account...
                </>
              ) : success ? (
                <>
                  <CheckCircle className="h-5 w-5 inline mr-2" />
                  Registration Complete
                </>
              ) : (
                'Create Account'
              )}
            </button>

            {/* Login Link */}
            <div className="text-center pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <button
                  onClick={navigateToLogin}
                  className="text-purple-600 hover:text-purple-500 font-medium"
                  disabled={loading || success}
                >
                  Sign in
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}