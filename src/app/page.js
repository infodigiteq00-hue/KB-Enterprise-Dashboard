'use client'

import React from 'react'
import { useState, useEffect } from 'react'
import Header from '@/components/Layout/Header'
import StatsCards from '@/components/Dashboard/StatsCards'
import RawMaterials from '@/components/Dashboard/RawMaterials'
import Manufacturing from '@/components/Dashboard/Manufacturing'
import SalesInventory from '@/components/Dashboard/SalesInventory'
import RecentSales from '@/components/Dashboard/RecentSales'
import WasteManagement from '@/components/Dashboard/WasteManagement'
import { dbOperations } from '@/lib/supabase'
import SettingsPanel from '@/components/Dashboard/SettingsPanel'

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('Raw Materials')
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalPipes: 0,
      monthlyRevenue: 0,
      ordersThisMonth: 0,
      lowStockItems: 0
    },
    rawMaterials: [],
    inventory: [],
    manufacturingRecords: [],
    salesTransactions: [],
    wasteRecords: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)

      console.log('🔄 Fetching dashboard data...')

      const [stats, rawMaterials, inventory, manufacturing, sales, waste] = await Promise.all([
        dbOperations.getDashboardStats(),
        dbOperations.getRawMaterials(),
        dbOperations.getProducts(),
        dbOperations.getManufacturingRecords(),
        dbOperations.getSalesTransactions(),
        dbOperations.getWasteRecords()
      ])

      const hasErrors = rawMaterials.error || inventory.error || manufacturing.error || sales.error || waste.error

      if (hasErrors) {
        console.error('❌ Database errors detected')
        setError('Some data could not be loaded. Please check your database connection.')
      }

      setDashboardData({
        stats: stats || {
          totalPipes: 0,
          monthlyRevenue: 0,
          ordersThisMonth: 0,
          lowStockItems: 0
        },
        rawMaterials: rawMaterials.data || [],
        inventory: inventory.data || [],
        manufacturingRecords: manufacturing.data || [],
        salesTransactions: sales.data || [],
        wasteRecords: waste.data || []
      })

      console.log('✅ Dashboard data loaded successfully!')
    } catch (error) {
      console.error('❌ Error fetching dashboard data:', error)
      setError(`Failed to load dashboard data: ${error.message}`)
      setDashboardData({
        stats: { totalPipes: 0, monthlyRevenue: 0, ordersThisMonth: 0, lowStockItems: 0 },
        rawMaterials: [],
        inventory: [],
        manufacturingRecords: [],
        salesTransactions: [],
        wasteRecords: []
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const refreshData = () => {
    console.log('🔄 Refreshing dashboard data...')
    fetchData()
  }

  // Raw Materials Update Function for Manufacturing
  const updateRawMaterialQuantity = async (action, materialData) => {
    try {
      const updatedRawMaterials = [...dashboardData.rawMaterials]
      const materialIndex = updatedRawMaterials.findIndex(
        material => material.material_name === materialData.material_name
      )

      if (materialIndex !== -1) {
        const currentQuantity = parseFloat(updatedRawMaterials[materialIndex].current_quantity) || 0

        if (action === 'decrease') {
          const newQuantity = currentQuantity - parseFloat(materialData.quantity)
          updatedRawMaterials[materialIndex].current_quantity = Math.max(0, newQuantity)
        }

        setDashboardData(prev => ({
          ...prev,
          rawMaterials: updatedRawMaterials
        }))

        console.log(`Raw material ${materialData.material_name} updated: ${action} ${materialData.quantity}`)
      }
    } catch (error) {
      console.error('Error updating raw material:', error)
    }
  }

  // Add Product to Inventory
  const addProductToInventory = (productData) => {
    const newProduct = {
      id: Math.random().toString(36).substr(2, 9),
      brand_name: productData.brand_name,
      product_name: productData.product_name,
      available_length: productData.available_length,
      price_per_meter: productData.price_per_meter || 0,
      status: 'Available',
      last_updated: new Date().toISOString().split('T')[0]
    }

    setDashboardData(prev => ({
      ...prev,
      inventory: [...prev.inventory, newProduct]
    }))

    console.log('Product added to inventory:', newProduct)
  }

  // Add Waste Record
  const addWasteRecord = (wasteData) => {
    const newWasteRecord = {
      id: Math.random().toString(36).substr(2, 9),
      date: wasteData.date,
      product_name: wasteData.product_name,
      quantity: wasteData.quantity,
      reason: wasteData.reason
    }

    setDashboardData(prev => ({
      ...prev,
      wasteRecords: [...prev.wasteRecords, newWasteRecord]
    }))

    console.log('Waste record added:', newWasteRecord)
  }

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-15 w-15 border-b-2" style={{ borderColor: '#f0f0f0' }}></div>
        </div>
      )
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-64 bg-red-50 rounded-lg border border-red-200">
          <div className="text-red-600 mb-4">
            <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-red-700 text-center mb-4">{error}</p>
          <button
            onClick={refreshData}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )
    }

    switch (activeTab) {
      case 'Manufacturing':
        return (
          <Manufacturing
            rawMaterialsData={dashboardData.rawMaterials}
            onRawMaterialUpdate={updateRawMaterialQuantity}
            onProductAdd={addProductToInventory}
            onWasteAdd={addWasteRecord}
          />
        )
      case 'Sales':
        return (
          <div className='space-y-6'>
            <SalesInventory data={dashboardData.inventory} onRefresh={refreshData} />
          </div>
        )
      case 'Reports':
        return (
          <WasteManagement data={dashboardData.wasteRecords} onRefresh={refreshData} />
        )
      case 'Settings':
        return <SettingsPanel />
      default:
        return (
          <RawMaterials
            data={dashboardData.rawMaterials}
            onRefresh={refreshData}
            onQuantityUpdate={updateRawMaterialQuantity}
          />
        )
    }
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-8xl mx-auto space-y-6">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />
        <StatsCards stats={dashboardData.stats} />

        {!loading && !error && (
          <div className="text-xs text-green-600 bg-green-50 px-3 py-1 rounded-md inline-flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            Connected to Supabase database
          </div>
        )}

        {renderContent()}
      </div>
    </div>
  )
}