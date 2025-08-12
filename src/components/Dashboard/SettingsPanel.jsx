
// import React, { useState, useEffect } from 'react'
// import { Package, Save, AlertTriangle, Check, X, ChevronDown, ChevronUp, Settings, User, LogOut } from 'lucide-react'
// import { supabase } from '../../lib/supabase'
// import { useRouter } from 'next/navigation'

// // User Profile Component
// function UserProfile({ user }) {
//   if (!user) {
//     return (
//       <div className="p-4 text-center">
//         <User className="h-8 w-8 text-gray-400 mx-auto mb-2" />
//         <p className="text-sm text-gray-500">Loading user data...</p>
//       </div>
//     )
//   }

//   return (
//     <div className="p-4 border-b border-purple-200">
//       <div className="flex items-center space-x-3 mb-4">
//         <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
//           <User className="h-6 w-6 text-purple-600" />
//         </div>
//         <div>
//           <h3 className="font-semibold text-gray-800">
//             {user.first_name} {user.last_name}
//           </h3>
//           <p className="text-sm text-gray-600">{user.position}</p>
//         </div>
//       </div>

//       <div className="space-y-2 text-sm">
//         <div>
//           <span className="font-medium text-gray-700">Email:</span>
//           <p className="text-gray-600 break-all">{user.email}</p>
//         </div>
//         <div>
//           <span className="font-medium text-gray-700">Phone:</span>
//           <p className="text-gray-600">{user.phone_number}</p>
//         </div>
//         <div>
//           <span className="font-medium text-gray-700">Status:</span>
//           <span className={`ml-2 px-2 py-1 rounded-full text-xs ${user.is_active
//               ? 'bg-green-100 text-green-800'
//               : 'bg-red-100 text-red-800'
//             }`}>
//             {user.is_active ? 'Active' : 'Inactive'}
//           </span>
//         </div>
//         <div>
//           <span className="font-medium text-gray-700">Joined:</span>
//           <p className="text-gray-600">
//             {new Date(user.created_at).toLocaleDateString('en-US', {
//               year: 'numeric',
//               month: 'short',
//               day: 'numeric'
//             })}
//           </p>
//         </div>
//       </div>
//     </div>
//   )
// }

// // Sidebar Component
// function Sidebar({ activeTab, setActiveTab, user, onLogout, logoutLoading }) {
//   const sidebarItems = [
//     { id: 'profile', label: 'User Profile', icon: User },
//     { id: 'inventory', label: 'Inventory Settings', icon: Package },
//   ]

//   return (
//     <div className="w-64 bg-white border-r-2 border-purple-200 min-h-screen">
//       <div className="p-4 border-b-2 border-purple-200">
//         <div className="flex items-center space-x-2">
//           <Settings className="h-6 w-6 text-purple-600" />
//           <h2 className="text-xl font-bold text-gray-800">Settings</h2>
//         </div>
//       </div>

//       {/* User Profile Section */}
//       {activeTab === 'profile' && <UserProfile user={user} />}

//       {/* Navigation Menu */}
//       <div className="p-4">
//         <nav className="space-y-2">
//           {sidebarItems.map((item) => {
//             const Icon = item.icon
//             const isActive = activeTab === item.id

//             return (
//               <button
//                 key={item.id}
//                 onClick={() => setActiveTab(item.id)}
//                 className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left transition-all duration-200 ${isActive
//                     ? 'bg-purple-100 text-purple-700 border-l-4 border-purple-500'
//                     : 'text-gray-700 hover:bg-purple-50 hover:text-purple-600'
//                   }`}
//               >
//                 <Icon className="h-5 w-5" />
//                 <span className="font-medium">{item.label}</span>
//               </button>
//             )
//           })}
//         </nav>

//         {/* Logout Button */}
//         <div className="mt-8 pt-4 border-t border-purple-200">
//           <button
//             onClick={onLogout}
//             disabled={logoutLoading}
//             className="w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left transition-all duration-200 text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             <LogOut className={`h-5 w-5 ${logoutLoading ? 'animate-spin' : ''}`} />
//             <span className="font-medium">
//               {logoutLoading ? 'Logging out...' : 'Logout'}
//             </span>
//           </button>
//         </div>
//       </div>
//     </div>
//   )
// }

// // Original Inventory Settings Component (unchanged)
// function InventorySettings() {
//   const [brandProducts, setBrandProducts] = useState({})
//   const [expandedBrands, setExpandedBrands] = useState({})
//   const [saveStatus, setSaveStatus] = useState('')
//   const [loading, setLoading] = useState(true)

//   // Load brands and products from manufacturing table and inventory settings
//   useEffect(() => {
//     loadInventoryData()
//   }, [])

//   const loadInventoryData = async () => {
//     try {
//       setLoading(true)

//       // Get unique brands from manufacturing table
//       const { data: manufacturingData, error: manufacturingError } = await supabase
//         .from('manufacturing')
//         .select('id, brand_name, product_name')
//         .order('brand_name')

//       if (manufacturingError) {
//         console.error('Manufacturing data error:', manufacturingError)
//         throw manufacturingError
//       }

//       // Get existing inventory settings
//       const { data: settingsData, error: settingsError } = await supabase
//         .from('inventory_settings')
//         .select('*')

//       if (settingsError) {
//         console.error('Settings data error:', settingsError)
//         throw settingsError
//       }

//       // Group manufacturing data by brand and remove duplicates
//       const groupedData = {}
//       const seenProducts = new Set()

//       manufacturingData?.forEach(item => {
//         const productKey = `${item.brand_name}-${item.product_name}`

//         // Skip if we've already seen this brand-product combination
//         if (seenProducts.has(productKey)) {
//           return
//         }
//         seenProducts.add(productKey)

//         if (!groupedData[item.brand_name]) {
//           groupedData[item.brand_name] = []
//         }

//         // Find existing setting for this brand-product combination
//         const existingSetting = settingsData?.find(
//           setting => setting.brand_name === item.brand_name &&
//             setting.product_name === item.product_name
//         )

//         groupedData[item.brand_name].push({
//           id: item.id,
//           manufacturing_id: item.id,
//           product_name: item.product_name,
//           low_stock_threshold: existingSetting ? existingSetting.low_stock_threshold : 0,
//           settings_id: existingSetting ? existingSetting.id : null
//         })
//       })

//       setBrandProducts(groupedData)
//       setLoading(false)
//     } catch (error) {
//       console.error('Error loading inventory data:', error)
//       setLoading(false)
//     }
//   }

//   const handleThresholdChange = (brandName, manufacturingId, newThreshold) => {
//     setBrandProducts(prev => ({
//       ...prev,
//       [brandName]: prev[brandName].map(product =>
//         product.manufacturing_id === manufacturingId
//           ? { ...product, low_stock_threshold: parseInt(newThreshold) || 0 }
//           : product
//       )
//     }))
//   }

//   const toggleBrandExpansion = (brandName) => {
//     setExpandedBrands(prev => ({
//       ...prev,
//       [brandName]: !prev[brandName]
//     }))
//   }

//   const handleSaveSettings = async () => {
//     setSaveStatus('saving')

//     try {
//       // Use Map to ensure unique brand-product combinations
//       const settingsMap = new Map()

//       Object.entries(brandProducts).forEach(([brandName, products]) => {
//         products.forEach(product => {
//           const key = `${brandName}-${product.product_name}`
//           settingsMap.set(key, {
//             brand_name: brandName,
//             product_name: product.product_name,
//             low_stock_threshold: product.low_stock_threshold,
//             manufacturing_id: product.manufacturing_id,
//             updated_at: new Date().toISOString()
//           })
//         })
//       })

//       // Convert Map to array
//       const settingsToUpsert = Array.from(settingsMap.values())

//       console.log('Unique data to upsert:', settingsToUpsert)

//       // Use upsert with proper conflict resolution
//       const { error } = await supabase
//         .from('inventory_settings')
//         .upsert(settingsToUpsert, {
//           onConflict: 'brand_name,product_name',
//           ignoreDuplicates: false
//         })

//       if (error) {
//         console.error('Upsert error:', error)
//         throw error
//       }

//       setSaveStatus('success')
//       setTimeout(() => setSaveStatus(''), 3000)

//       // Reload data to get updated IDs
//       await loadInventoryData()
//     } catch (error) {
//       console.error('Error saving inventory settings:', error)
//       setSaveStatus('error')
//       setTimeout(() => setSaveStatus(''), 5000)
//     }
//   }

//   // Add this useEffect for debugging
//   useEffect(() => {
//     console.log('Brand products updated:', brandProducts)
//   }, [brandProducts])

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center p-8">
//         <div className="text-center">
//           <Package className="h-8 w-8 text-purple-600 mx-auto mb-2 animate-spin" />
//           <p className="text-gray-600">Loading inventory settings...</p>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div>
//       <div className="mb-6">
//         <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Inventory Settings</h3>
//         <p className="text-sm sm:text-base text-gray-600">Configure low stock alert thresholds for products by brand</p>
//       </div>

//       <div className="space-y-6">
//         {/* Brand-wise Product Settings */}
//         <div>
//           <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-4">Low Stock Alert Thresholds by Brand</h4>

//           {Object.keys(brandProducts).length === 0 ? (
//             <div className="text-center p-8 bg-gray-50 rounded-lg border-2 border-purple-200">
//               <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
//               <p className="text-gray-600">No brands found in manufacturing data</p>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {Object.entries(brandProducts).map(([brandName, products]) => {
//                 const isExpanded = expandedBrands[brandName]
//                 const lowStockCount = products.filter(product =>
//                   product.low_stock_threshold > 0
//                 ).length

//                 return (
//                   <div key={brandName} className="border-2 border-purple-200 rounded-lg overflow-hidden">
//                     {/* Brand Header */}
//                     <button
//                       onClick={() => toggleBrandExpansion(brandName)}
//                       className="w-full flex items-center justify-between p-4 bg-purple-50 hover:bg-purple-100 transition-colors text-left"
//                     >
//                       <div className="flex items-center space-x-3">
//                         <Package className="h-5 w-5 text-purple-600" />
//                         <div>
//                           <h5 className="font-semibold text-gray-800 text-sm sm:text-base">{brandName}</h5>
//                           <p className="text-xs sm:text-sm text-gray-600">
//                             {products.length} Products
//                             {lowStockCount > 0 && (
//                               <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
//                                 {lowStockCount} Configured
//                               </span>
//                             )}
//                           </p>
//                         </div>
//                       </div>
//                       <div className="flex items-center space-x-2">
//                         {isExpanded ? (
//                           <ChevronUp className="h-5 w-5 text-gray-600" />
//                         ) : (
//                           <ChevronDown className="h-5 w-5 text-gray-600" />
//                         )}
//                       </div>
//                     </button>

//                     {/* Brand Products */}
//                     {isExpanded && (
//                       <div className="border-t-2 border-purple-200">
//                         {products.map((product, index) => (
//                           <div key={`${product.manufacturing_id}-${index}`} className="p-4 border-b border-purple-100 last:border-b-0">
//                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
//                               <div className="flex-1">
//                                 <div className="flex items-start sm:items-center space-x-3">
//                                   <Package className="h-4 w-4 text-gray-600 mt-1 sm:mt-0 flex-shrink-0" />
//                                   <div>
//                                     <h6 className="font-medium text-gray-800 text-sm sm:text-base">
//                                       {product.product_name}
//                                     </h6>
//                                     <p className="text-xs sm:text-sm text-gray-600">
//                                       Manufacturing ID: {product.manufacturing_id}
//                                     </p>
//                                   </div>
//                                 </div>
//                               </div>

//                               <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
//                                 {product.low_stock_threshold > 0 && (
//                                   <div className="flex items-center space-x-1 text-blue-600">
//                                     <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4" />
//                                     <span className="text-xs sm:text-sm font-medium">Alert Set</span>
//                                   </div>
//                                 )}

//                                 <div className="flex items-center space-x-2">
//                                   <label className="text-xs sm:text-sm font-medium text-gray-700">
//                                     Threshold:
//                                   </label>
//                                   <input
//                                     type="number"
//                                     value={product.low_stock_threshold}
//                                     onChange={(e) => handleThresholdChange(brandName, product.manufacturing_id, e.target.value)}
//                                     className="w-20 sm:w-24 px-2 py-1 border-2 border-purple-200 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-400 text-xs sm:text-sm"
//                                     min="0"
//                                     placeholder="0"
//                                   />
//                                   <span className="text-xs sm:text-sm text-gray-600">units</span>
//                                 </div>
//                               </div>
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </div>
//                 )
//               })}
//             </div>
//           )}
//         </div>

//         {/* Save Button */}
//         <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
//           <button
//             onClick={handleSaveSettings}
//             className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 text-white rounded-lg transition-all duration-200 shadow-lg font-medium border-2 border-purple-400 hover:border-purple-500 text-sm sm:text-base"
//             style={{ backgroundColor: '#8B7CF8' }}
//             disabled={saveStatus === 'saving' || Object.keys(brandProducts).length === 0}
//           >
//             <Save className="h-4 w-4" />
//             <span>{saveStatus === 'saving' ? 'Saving...' : 'Save Settings'}</span>
//           </button>

//           {saveStatus === 'success' && (
//             <div className="flex items-center space-x-2 text-green-600 text-sm sm:text-base">
//               <Check className="h-4 w-4 sm:h-5 sm:w-5" />
//               <span>Settings saved successfully!</span>
//             </div>
//           )}

//           {saveStatus === 'error' && (
//             <div className="flex items-center space-x-2 text-red-600 text-sm sm:text-base">
//               <X className="h-4 w-4 sm:h-5 sm:w-5" />
//               <span>Error saving settings. Please try again.</span>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

// // Main Component
// export default function SettingsPage() {
//   const [activeTab, setActiveTab] = useState('inventory')
//   const [user, setUser] = useState(null)
//   const [userLoading, setUserLoading] = useState(true)
//   const [logoutLoading, setLogoutLoading] = useState(false)
//   const router = useRouter()

//   // Load user data
//   useEffect(() => {
//     loadUserData()
//   }, [])

//   const loadUserData = async () => {
//     try {
//       setUserLoading(true)

//       // In real app, get current user ID from auth context or localStorage
//       // For demo, we'll get the first user from database
//       const { data: userData, error: userError } = await supabase
//         .from('users')
//         .select('*')
//         .limit(1)
//         .single()

//       if (userError) {
//         console.error('User data error:', userError)
//       } else {
//         setUser(userData)
//       }
//     } catch (error) {
//       console.error('Error loading user data:', error)
//     } finally {
//       setUserLoading(false)
//     }
//   }

//   // Handle logout functionality
//   const handleLogout = async () => {
//     try {
//       setLogoutLoading(true)
      
//       // Update user status to inactive in database
//       if (user?.id) {
//         const { error: updateError } = await supabase
//           .from('users')
//           .update({ 
//             is_active: false,
//             updated_at: new Date().toISOString()
//           })
//           .eq('id', user.id)

//         if (updateError) {
//           console.error('Error updating user status:', updateError)
//           // Don't throw error here, continue with logout process
//         }
//       }

//       // Call logout API to clear cookies
//       const response = await fetch('/api/auth/logout', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//       })

//       const result = await response.json()

//       if (response.ok && result.success) {
//         console.log('Logout successful')
        
//         // Clear any client-side storage if needed
//         if (typeof window !== 'undefined') {
//           localStorage.clear()
//           sessionStorage.clear()
//         }

//         // Redirect to login page
//         router.push('/login')
//       } else {
//         throw new Error(result.message || 'Logout failed')
//       }
//     } catch (error) {
//       console.error('Logout error:', error)
//       alert('Error during logout. Please try again.')
//     } finally {
//       setLogoutLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 flex">
//       <Sidebar 
//         activeTab={activeTab} 
//         setActiveTab={setActiveTab} 
//         user={user} 
//         onLogout={handleLogout}
//         logoutLoading={logoutLoading}
//       />

//       <div className="flex-1 p-6">
//         <div className="max-w-6xl mx-auto">
//           {activeTab === 'profile' && (
//             <div className="bg-white rounded-lg shadow-lg p-6">
//               <div className="mb-6">
//                 <h3 className="text-2xl font-bold text-gray-800 mb-2">User Profile</h3>
//                 <p className="text-gray-600">View your account information and details</p>
//               </div>

//               {userLoading ? (
//                 <div className="flex items-center justify-center p-8">
//                   <div className="text-center">
//                     <User className="h-8 w-8 text-purple-600 mx-auto mb-2 animate-pulse" />
//                     <p className="text-gray-600">Loading user profile...</p>
//                   </div>
//                 </div>
//               ) : user ? (
//                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//                   {/* Profile Info */}
//                   <div className="space-y-4">
//                     <div className="flex items-center space-x-4 mb-6">
//                       <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
//                         <User className="h-8 w-8 text-purple-600" />
//                       </div>
//                       <div>
//                         <h4 className="text-xl font-semibold text-gray-800">
//                           {user.first_name} {user.last_name}
//                         </h4>
//                         <p className="text-gray-600">{user.position}</p>
//                       </div>
//                     </div>

//                     <div className="space-y-3">
//                       <div className="border-b border-gray-200 pb-2">
//                         <label className="text-sm font-medium text-gray-500">Full Name</label>
//                         <p className="text-gray-800">{user.first_name} {user.last_name}</p>
//                       </div>

//                       <div className="border-b border-gray-200 pb-2">
//                         <label className="text-sm font-medium text-gray-500">Email Address</label>
//                         <p className="text-gray-800 break-all">{user.email}</p>
//                       </div>

//                       <div className="border-b border-gray-200 pb-2">
//                         <label className="text-sm font-medium text-gray-500">Phone Number</label>
//                         <p className="text-gray-800">{user.phone_number}</p>
//                       </div>

//                       <div className="border-b border-gray-200 pb-2">
//                         <label className="text-sm font-medium text-gray-500">Position</label>
//                         <p className="text-gray-800">{user.position}</p>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Account Details */}
//                   <div className="space-y-4">
//                     <h5 className="text-lg font-semibold text-gray-800 mb-4">Account Details</h5>

//                     <div className="space-y-3">
//                       <div className="border-b border-gray-200 pb-2">
//                         <label className="text-sm font-medium text-gray-500">Account Status</label>
//                         <div className="flex items-center space-x-2">
//                           <span className={`px-3 py-1 rounded-full text-sm font-medium ${user.is_active
//                               ? 'bg-green-100 text-green-800'
//                               : 'bg-red-100 text-red-800'
//                             }`}>
//                             {user.is_active ? 'Active' : 'Inactive'}
//                           </span>
//                         </div>
//                       </div>

//                       <div className="border-b border-gray-200 pb-2">
//                         <label className="text-sm font-medium text-gray-500">Member Since</label>
//                         <p className="text-gray-800">
//                           {new Date(user.created_at).toLocaleDateString('en-US', {
//                             weekday: 'long',
//                             year: 'numeric',
//                             month: 'long',
//                             day: 'numeric'
//                           })}
//                         </p>
//                       </div>

//                       <div className="border-b border-gray-200 pb-2">
//                         <label className="text-sm font-medium text-gray-500">User ID</label>
//                         <p className="text-gray-800 font-mono text-sm">{user.id}</p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               ) : (
//                 <div className="text-center p-8">
//                   <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
//                   <p className="text-gray-600">No user data found</p>
//                 </div>
//               )}
//             </div>
//           )}

//           {activeTab === 'inventory' && (
//             <div className="bg-white rounded-lg shadow-lg p-6">
//               <InventorySettings />
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

import React, { useState, useEffect } from 'react'
import { Package, Save, AlertTriangle, Check, X, ChevronDown, ChevronUp, Settings, User, LogOut } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'

// User Profile Component - Shows only current authenticated user
function UserProfile({ user, loading }) {
  if (loading) {
    return (
      <div className="p-4 text-center">
        <User className="h-8 w-8 text-gray-400 mx-auto mb-2 animate-pulse" />
        <p className="text-sm text-gray-500">Loading user data...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="p-4 text-center">
        <User className="h-8 w-8 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-500">No user data found</p>
      </div>
    )
  }

  return (
    <div className="p-4 border-b border-purple-200">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
          <User className="h-6 w-6 text-purple-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800">
            {user.first_name} {user.last_name}
          </h3>
          <p className="text-sm text-gray-600">{user.position}</p>
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div>
          <span className="font-medium text-gray-700">Email:</span>
          <p className="text-gray-600 break-all">{user.email}</p>
        </div>
        <div>
          <span className="font-medium text-gray-700">Phone:</span>
          <p className="text-gray-600">{user.phone_number}</p>
        </div>
        <div>
          <span className="font-medium text-gray-700">Status:</span>
          <span className={`ml-2 px-2 py-1 rounded-full text-xs ${user.is_active
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
            }`}>
            {user.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>
        <div>
          <span className="font-medium text-gray-700">Joined:</span>
          <p className="text-gray-600">
            {new Date(user.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })}
          </p>
        </div>
      </div>
    </div>
  )
}

// Sidebar Component
function Sidebar({ activeTab, setActiveTab, user, userLoading, onLogout, logoutLoading }) {
  const sidebarItems = [
    { id: 'profile', label: 'User Profile', icon: User },
    { id: 'inventory', label: 'Inventory Settings', icon: Package },
  ]

  return (
    <div className="w-64 bg-white border-r-2 border-purple-200 min-h-screen">
      <div className="p-4 border-b-2 border-purple-200">
        <div className="flex items-center space-x-2">
          <Settings className="h-6 w-6 text-purple-600" />
          <h2 className="text-xl font-bold text-gray-800">Settings</h2>
        </div>
      </div>

      {/* User Profile Section - Only show when profile tab is active */}
      {activeTab === 'profile' && <UserProfile user={user} loading={userLoading} />}

      {/* Navigation Menu */}
      <div className="p-4">
        <nav className="space-y-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left transition-all duration-200 ${isActive
                    ? 'bg-purple-100 text-purple-700 border-l-4 border-purple-500'
                    : 'text-gray-700 hover:bg-purple-50 hover:text-purple-600'
                  }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Logout Button */}
        <div className="mt-8 pt-4 border-t border-purple-200">
          <button
            onClick={onLogout}
            disabled={logoutLoading}
            className="w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left transition-all duration-200 text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LogOut className={`h-5 w-5 ${logoutLoading ? 'animate-spin' : ''}`} />
            <span className="font-medium">
              {logoutLoading ? 'Logging out...' : 'Logout'}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

// Original Inventory Settings Component (unchanged)
function InventorySettings() {
  const [brandProducts, setBrandProducts] = useState({})
  const [expandedBrands, setExpandedBrands] = useState({})
  const [saveStatus, setSaveStatus] = useState('')
  const [loading, setLoading] = useState(true)

  // Load brands and products from manufacturing table and inventory settings
  useEffect(() => {
    loadInventoryData()
  }, [])

  const loadInventoryData = async () => {
    try {
      setLoading(true)

      // Get unique brands from manufacturing table
      const { data: manufacturingData, error: manufacturingError } = await supabase
        .from('manufacturing')
        .select('id, brand_name, product_name')
        .order('brand_name')

      if (manufacturingError) {
        console.error('Manufacturing data error:', manufacturingError)
        throw manufacturingError
      }

      // Get existing inventory settings
      const { data: settingsData, error: settingsError } = await supabase
        .from('inventory_settings')
        .select('*')

      if (settingsError) {
        console.error('Settings data error:', settingsError)
        throw settingsError
      }

      // Group manufacturing data by brand and remove duplicates
      const groupedData = {}
      const seenProducts = new Set()

      manufacturingData?.forEach(item => {
        const productKey = `${item.brand_name}-${item.product_name}`

        // Skip if we've already seen this brand-product combination
        if (seenProducts.has(productKey)) {
          return
        }
        seenProducts.add(productKey)

        if (!groupedData[item.brand_name]) {
          groupedData[item.brand_name] = []
        }

        // Find existing setting for this brand-product combination
        const existingSetting = settingsData?.find(
          setting => setting.brand_name === item.brand_name &&
            setting.product_name === item.product_name
        )

        groupedData[item.brand_name].push({
          id: item.id,
          manufacturing_id: item.id,
          product_name: item.product_name,
          low_stock_threshold: existingSetting ? existingSetting.low_stock_threshold : 0,
          settings_id: existingSetting ? existingSetting.id : null
        })
      })

      setBrandProducts(groupedData)
      setLoading(false)
    } catch (error) {
      console.error('Error loading inventory data:', error)
      setLoading(false)
    }
  }

  const handleThresholdChange = (brandName, manufacturingId, newThreshold) => {
    setBrandProducts(prev => ({
      ...prev,
      [brandName]: prev[brandName].map(product =>
        product.manufacturing_id === manufacturingId
          ? { ...product, low_stock_threshold: parseInt(newThreshold) || 0 }
          : product
      )
    }))
  }

  const toggleBrandExpansion = (brandName) => {
    setExpandedBrands(prev => ({
      ...prev,
      [brandName]: !prev[brandName]
    }))
  }

  const handleSaveSettings = async () => {
    setSaveStatus('saving')

    try {
      // Use Map to ensure unique brand-product combinations
      const settingsMap = new Map()

      Object.entries(brandProducts).forEach(([brandName, products]) => {
        products.forEach(product => {
          const key = `${brandName}-${product.product_name}`
          settingsMap.set(key, {
            brand_name: brandName,
            product_name: product.product_name,
            low_stock_threshold: product.low_stock_threshold,
            manufacturing_id: product.manufacturing_id,
            updated_at: new Date().toISOString()
          })
        })
      })

      // Convert Map to array
      const settingsToUpsert = Array.from(settingsMap.values())

      console.log('Unique data to upsert:', settingsToUpsert)

      // Use upsert with proper conflict resolution
      const { error } = await supabase
        .from('inventory_settings')
        .upsert(settingsToUpsert, {
          onConflict: 'brand_name,product_name',
          ignoreDuplicates: false
        })

      if (error) {
        console.error('Upsert error:', error)
        throw error
      }

      setSaveStatus('success')
      setTimeout(() => setSaveStatus(''), 3000)

      // Reload data to get updated IDs
      await loadInventoryData()
    } catch (error) {
      console.error('Error saving inventory settings:', error)
      setSaveStatus('error')
      setTimeout(() => setSaveStatus(''), 5000)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <Package className="h-8 w-8 text-purple-600 mx-auto mb-2 animate-spin" />
          <p className="text-gray-600">Loading inventory settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Inventory Settings</h3>
        <p className="text-sm sm:text-base text-gray-600">Configure low stock alert thresholds for products by brand</p>
      </div>

      <div className="space-y-6">
        {/* Brand-wise Product Settings */}
        <div>
          <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-4">Low Stock Alert Thresholds by Brand</h4>

          {Object.keys(brandProducts).length === 0 ? (
            <div className="text-center p-8 bg-gray-50 rounded-lg border-2 border-purple-200">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No brands found in manufacturing data</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(brandProducts).map(([brandName, products]) => {
                const isExpanded = expandedBrands[brandName]
                const lowStockCount = products.filter(product =>
                  product.low_stock_threshold > 0
                ).length

                return (
                  <div key={brandName} className="border-2 border-purple-200 rounded-lg overflow-hidden">
                    {/* Brand Header */}
                    <button
                      onClick={() => toggleBrandExpansion(brandName)}
                      className="w-full flex items-center justify-between p-4 bg-purple-50 hover:bg-purple-100 transition-colors text-left"
                    >
                      <div className="flex items-center space-x-3">
                        <Package className="h-5 w-5 text-purple-600" />
                        <div>
                          <h5 className="font-semibold text-gray-800 text-sm sm:text-base">{brandName}</h5>
                          <p className="text-xs sm:text-sm text-gray-600">
                            {products.length} Products
                            {lowStockCount > 0 && (
                              <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                                {lowStockCount} Configured
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {isExpanded ? (
                          <ChevronUp className="h-5 w-5 text-gray-600" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-gray-600" />
                        )}
                      </div>
                    </button>

                    {/* Brand Products */}
                    {isExpanded && (
                      <div className="border-t-2 border-purple-200">
                        {products.map((product, index) => (
                          <div key={`${product.manufacturing_id}-${index}`} className="p-4 border-b border-purple-100 last:border-b-0">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                              <div className="flex-1">
                                <div className="flex items-start sm:items-center space-x-3">
                                  <Package className="h-4 w-4 text-gray-600 mt-1 sm:mt-0 flex-shrink-0" />
                                  <div>
                                    <h6 className="font-medium text-gray-800 text-sm sm:text-base">
                                      {product.product_name}
                                    </h6>
                                    <p className="text-xs sm:text-sm text-gray-600">
                                      Manufacturing ID: {product.manufacturing_id}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                                {product.low_stock_threshold > 0 && (
                                  <div className="flex items-center space-x-1 text-blue-600">
                                    <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4" />
                                    <span className="text-xs sm:text-sm font-medium">Alert Set</span>
                                  </div>
                                )}

                                <div className="flex items-center space-x-2">
                                  <label className="text-xs sm:text-sm font-medium text-gray-700">
                                    Threshold:
                                  </label>
                                  <input
                                    type="number"
                                    value={product.low_stock_threshold}
                                    onChange={(e) => handleThresholdChange(brandName, product.manufacturing_id, e.target.value)}
                                    className="w-20 sm:w-24 px-2 py-1 border-2 border-purple-200 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-400 text-xs sm:text-sm"
                                    min="0"
                                    placeholder="0"
                                  />
                                  <span className="text-xs sm:text-sm text-gray-600">units</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
          <button
            onClick={handleSaveSettings}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 text-white rounded-lg transition-all duration-200 shadow-lg font-medium border-2 border-purple-400 hover:border-purple-500 text-sm sm:text-base"
            style={{ backgroundColor: '#8B7CF8' }}
            disabled={saveStatus === 'saving' || Object.keys(brandProducts).length === 0}
          >
            <Save className="h-4 w-4" />
            <span>{saveStatus === 'saving' ? 'Saving...' : 'Save Settings'}</span>
          </button>

          {saveStatus === 'success' && (
            <div className="flex items-center space-x-2 text-green-600 text-sm sm:text-base">
              <Check className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Settings saved successfully!</span>
            </div>
          )}

          {saveStatus === 'error' && (
            <div className="flex items-center space-x-2 text-red-600 text-sm sm:text-base">
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Error saving settings. Please try again.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Main Component
export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('inventory')
  const [user, setUser] = useState(null)
  const [userLoading, setUserLoading] = useState(true)
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const router = useRouter()

  // Load current authenticated user data
  useEffect(() => {
    loadCurrentUser()
  }, [])

  const loadCurrentUser = async () => {
    try {
      setUserLoading(true)
      setAuthError('')

      console.log('Loading current user...')

      // Call API to get current authenticated user
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'include', // Include cookies
      })

      const data = await response.json()
      console.log('API Response:', data)

      if (response.ok && data.success) {
        setUser(data.user)
        console.log('✅ Current user loaded successfully:', data.user)
      } else {
        console.error('❌ Failed to load user:', data.message)
        setAuthError(data.message)
        
        // If unauthorized, redirect to login
        if (response.status === 401) {
          console.log('🔄 Redirecting to login due to unauthorized access')
          router.push('/login')
        }
      }
    } catch (error) {
      console.error('❌ Error loading current user:', error)
      setAuthError('Failed to load user data')
      // On network error, also redirect to login
      router.push('/login')
    } finally {
      setUserLoading(false)
    }
  }

  // Handle logout functionality
  const handleLogout = async () => {
    try {
      setLogoutLoading(true)
      console.log('🔄 Logging out user...')

      // Call logout API
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies
      })

      const result = await response.json()

      if (response.ok && result.success) {
        console.log('✅ Logout successful')

        // Clear any client-side storage if needed
        if (typeof window !== 'undefined') {
          localStorage.clear()
          sessionStorage.clear()
        }

        // Redirect to login page
        router.push('/login')
      } else {
        throw new Error(result.message || 'Logout failed')
      }
    } catch (error) {
      console.error('❌ Logout error:', error)
      alert('Error during logout. Please try again.')
    } finally {
      setLogoutLoading(false)
    }
  }

  // Show error if authentication failed
  if (authError && !userLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">Authentication Error</h2>
            <p className="text-gray-600 mb-4">{authError}</p>
            <button
              onClick={() => router.push('/login')}
              className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        userLoading={userLoading}
        onLogout={handleLogout}
        logoutLoading={logoutLoading}
      />

      <div className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'profile' && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-2">User Profile</h3>
                <p className="text-gray-600">View your account information and details</p>
              </div>

              {userLoading ? (
                <div className="flex items-center justify-center p-8">
                  <div className="text-center">
                    <User className="h-8 w-8 text-purple-600 mx-auto mb-2 animate-pulse" />
                    <p className="text-gray-600">Loading user profile...</p>
                  </div>
                </div>
              ) : user ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Profile Info */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4 mb-6">
                      <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                        <User className="h-8 w-8 text-purple-600" />
                      </div>
                      <div>
                        <h4 className="text-xl font-semibold text-gray-800">
                          {user.first_name} {user.last_name}
                        </h4>
                        <p className="text-gray-600">{user.position}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="border-b border-gray-200 pb-2">
                        <label className="text-sm font-medium text-gray-500">Full Name</label>
                        <p className="text-gray-800">{user.first_name} {user.last_name}</p>
                      </div>

                      <div className="border-b border-gray-200 pb-2">
                        <label className="text-sm font-medium text-gray-500">Email Address</label>
                        <p className="text-gray-800 break-all">{user.email}</p>
                      </div>

                      <div className="border-b border-gray-200 pb-2">
                        <label className="text-sm font-medium text-gray-500">Phone Number</label>
                        <p className="text-gray-800">{user.phone_number}</p>
                      </div>

                      <div className="border-b border-gray-200 pb-2">
                        <label className="text-sm font-medium text-gray-500">Position</label>
                        <p className="text-gray-800">{user.position}</p>
                      </div>
                    </div>
                  </div>

                  {/* Account Details */}
                  <div className="space-y-4">
                    <h5 className="text-lg font-semibold text-gray-800 mb-4">Account Details</h5>

                    <div className="space-y-3">
                      <div className="border-b border-gray-200 pb-2">
                        <label className="text-sm font-medium text-gray-500">Account Status</label>
                        <div className="flex items-center space-x-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${user.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                            }`}>
                            {user.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>

                      <div className="border-b border-gray-200 pb-2">
                        <label className="text-sm font-medium text-gray-500">Member Since</label>
                        <p className="text-gray-800">
                          {new Date(user.created_at).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>

                      <div className="border-b border-gray-200 pb-2">
                        <label className="text-sm font-medium text-gray-500">Last Login</label>
                        <p className="text-gray-800">
                          {user.last_login ? new Date(user.last_login).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          }) : 'Never'}
                        </p>
                      </div>

                      <div className="border-b border-gray-200 pb-2">
                        <label className="text-sm font-medium text-gray-500">User ID</label>
                        <p className="text-gray-800 font-mono text-sm">{user.id}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center p-8">
                  <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No user data found</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <InventorySettings />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
