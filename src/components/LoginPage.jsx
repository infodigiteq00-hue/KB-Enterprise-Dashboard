'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Kb_Enterprise from "../../public/Kb_Enterprise.png"
import { Factory, Eye, EyeOff, Mail, Lock, AlertCircle, Loader, CheckCircle, ArrowRight } from 'lucide-react'
import Image from 'next/image'

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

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
    if (!formData.email) {
      setError('Email is required')
      return false
    }
    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address')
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

  const handleLogin = async () => {
    if (!validateForm()) return

    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      // Login API call
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
          rememberMe: rememberMe
        })
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setSuccess(true)
        console.log('User logged in successfully:', data.user)

        // Redirect to dashboard after short delay
        setTimeout(() => {
          router.push('/')
        }, 1500)

      } else {
        setError(data.message || 'Login failed. Please check your credentials.')
      }

    } catch (error) {
      console.error('Login error:', error)
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin()
    }
  }

  const navigateToSignup = () => {
    router.push('/signup')
  }

  // Show redirecting screen
  if (success) {
    return (
      <div className="min-h-screen p-4 sm:p-6 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #8B7CF8 0%, #9D8DF1 50%, #C084FC 100%)' }}>
        <div className="bg-white rounded-2xl shadow-2xl p-8 sm:p-12 text-center max-w-md w-full mx-4">
          <div className="mb-6">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Welcome Back!</h2>
            <p className="text-gray-600 text-sm sm:text-base">Taking you to your dashboard</p>
          </div>

          <div className="flex justify-center items-center space-x-2 text-purple-600">
            <Loader className="animate-spin h-5 w-5 sm:h-6 sm:w-6" />
            <span className="text-base sm:text-lg font-medium">Please wait...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 sm:p-6" style={{ background: 'linear-gradient(135deg, #8B7CF8 0%, #9D8DF1 50%, #C084FC 100%)' }}>
      <div className="max-w-md w-full mx-auto space-y-6 sm:space-y-8 flex flex-col justify-center min-h-screen py-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center items-center mb-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white rounded-lg shadow-lg flex items-center justify-center">
              <Image
                src={Kb_Enterprise}
                alt="KB Enterprise Logo"
                height={85}
                width={85}
                className="rounded-lg"
                priority
              />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">KB Enterprise</h1>
          <p className="text-white/80 mt-2 text-sm sm:text-base">Production Management System</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 mx-2 sm:mx-0">
          <div className="text-center mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">Welcome Back</h2>
            <p className="text-gray-600 mt-2 text-sm sm:text-base">Sign in to your account</p>
          </div>

          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div className="text-green-700 text-sm">
                <p className="font-medium">Login successful!</p>
                <p>Redirecting to your dashboard...</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          <div className="space-y-4 sm:space-y-6">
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
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-sm sm:text-base"
                  placeholder="Enter your email"
                  disabled={loading || success}
                />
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
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-sm sm:text-base"
                  placeholder="Enter your password"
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

            {/* Remember Me */}
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                disabled={loading || success}
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                Remember me
              </label>
            </div>

            {/* Login Button */}
            <button
              onClick={handleLogin}
              disabled={loading || success}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 outline-none shadow-lg hover:shadow-xl text-sm sm:text-base"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin h-5 w-5 inline mr-2" />
                  Signing In...
                </>
              ) : success ? (
                <>
                  <CheckCircle className="h-5 w-5 inline mr-2" />
                  Login Successful
                </>
              ) : (
                <>
                  Sign In
                </>
              )}
            </button>

            {/* Sign Up Link */}
            <div className="text-center pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <button
                  onClick={navigateToSignup}
                  className="text-purple-600 hover:text-purple-500 font-medium"
                  disabled={loading || success}
                >
                  Create account
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-white/60 text-xs sm:text-sm">
          <p>© 2025 KB Enterprise. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}