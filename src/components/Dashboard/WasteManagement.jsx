"use client";
import { useState, useEffect } from 'react'
import { Edit2, Save, X, CheckCircle } from 'lucide-react'

export default function WasteManagement({ data = [], onRefresh = () => { } }) {
  const [loading, setLoading] = useState(false)
  const [editingRecord, setEditingRecord] = useState(null)
  const [wasteData, setWasteData] = useState(data)

  useEffect(() => {
    setWasteData(data)
  }, [data])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB')
  }

  // Calculate total waste
  const wasteByUnit = wasteData.reduce((acc, waste) => {
    const unit = waste.unit || 'kg'
    if (!acc[unit]) {
      acc[unit] = 0
    }
    acc[unit] += parseFloat(waste.quantity) || 0
    return acc
  }, {})

  // Edit waste record
  const handleEditRecord = async (record) => {
    setLoading(true)
    try {
      const response = await fetch('/api/waste', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      })
      const result = await response.json()

      if (result.success) {
        setWasteData(prev => prev.map(item =>
          item.id === record.id ? result.data[0] : item
        ))
        setEditingRecord(null)
        onRefresh()
        alert('Record updated successfully!')
      }
    } catch (error) {
      alert('Error updating record')
    } finally {
      setLoading(false)
    }
  }

  // Use waste (remove from waste)
  const handleUseWaste = async (record) => {
    if (!confirm(`Mark ${record.quantity} ${record.unit} of ${record.product_name} as used?`)) return

    setLoading(true)
    try {
      const response = await fetch(`/api/waste?id=${record.id}`, {
        method: 'DELETE'
      })
      const result = await response.json()

      if (result.success) {
        setWasteData(prev => prev.filter(item => item.id !== record.id))
        onRefresh()
        alert('Marked as used successfully!')
      }
    } catch (error) {
      alert('Error marking as used')
    } finally {
      setLoading(false)
    }
  }

  const startEdit = (record) => {
    setEditingRecord({ ...record })
  }

  const cancelEdit = () => {
    setEditingRecord(null)
  }

  const filteredWaste = wasteData || []

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
      <div className="p-4 sm:p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: '#8B7CF8' }}></div>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Waste Management Tracking</h2>
          </div>

          {/* Total Waste Display */}
          <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            <div className="text-xs text-red-600 font-medium">Total Waste</div>
            <div className="text-sm font-bold text-red-800">
              {Object.entries(wasteByUnit).map(([unit, quantity]) => (
                <span key={unit} className="mr-2">
                  {quantity.toFixed(2)} {unit}
                </span>
              ))}
              {Object.keys(wasteByUnit).length === 0 && '0 kg'}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {/* Table */}
        <div className="overflow-x-auto border border-gray-300 rounded-lg">
          <table className="w-full min-w-[700px] border-collapse">
            <thead>
              <tr style={{ backgroundColor: '#8B7CF8' }}>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 rounded-tl-lg whitespace-nowrap">Date</th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Product Name</th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Quantity</th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Reason</th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white rounded-tr-lg whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredWaste.length > 0 ? filteredWaste.map((waste, index) => (
                <tr
                  key={`${waste.date}-${waste.product_name}-${waste.quantity}-${index}`}
                  className={`hover:bg-gray-50 border-b border-gray-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                    }`}
                >
                  {editingRecord && editingRecord.id === waste.id ? (
                    <>
                      <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                        <input
                          type="date"
                          value={editingRecord.date}
                          onChange={(e) => setEditingRecord({ ...editingRecord, date: e.target.value })}
                          className="w-full px-2 py-1 border rounded text-xs"
                        />
                      </td>
                      <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                        <input
                          type="text"
                          value={editingRecord.product_name}
                          onChange={(e) => setEditingRecord({ ...editingRecord, product_name: e.target.value })}
                          className="w-full px-2 py-1 border rounded text-xs"
                        />
                      </td>
                      <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                        <div className="flex space-x-1">
                          <input
                            type="number"
                            step="0.01"
                            value={editingRecord.quantity}
                            onChange={(e) => setEditingRecord({ ...editingRecord, quantity: e.target.value })}
                            className="flex-1 px-2 py-1 border rounded text-xs"
                          />
                          <select
                            value={editingRecord.unit}
                            onChange={(e) => setEditingRecord({ ...editingRecord, unit: e.target.value })}
                            className="px-2 py-1 border rounded text-xs"
                          >
                            <option value="kg">kg</option>
                            <option value="lbs">lbs</option>
                            <option value="pieces">pieces</option>
                            <option value="meters">meters</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                        <textarea
                          value={editingRecord.reason}
                          onChange={(e) => setEditingRecord({ ...editingRecord, reason: e.target.value })}
                          className="w-full px-2 py-1 border rounded text-xs"
                          rows="2"
                        />
                      </td>
                      <td className="px-2 md:px-4 py-2 md:py-3">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditRecord(editingRecord)}
                            disabled={loading}
                            className="flex items-center space-x-1 bg-green-600 text-white rounded px-2 py-1 hover:bg-green-700 disabled:opacity-50 text-xs"
                            title="Save Changes"
                          >
                            <Save className="h-3 w-3" />
                            <span>Save</span>
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="flex items-center space-x-1 bg-gray-500 text-white rounded px-2 py-1 hover:bg-gray-600 text-xs"
                            title="Cancel Edit"
                          >
                            <X className="h-3 w-3" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">{formatDate(waste.date)}</td>
                      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                        {waste.product_name || '-'}
                      </td>
                      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                        <span className="font-medium text-red-600">{waste.quantity} {waste.unit}</span>
                      </td>
                      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                        {waste.reason}
                      </td>
                      <td className="px-2 md:px-4 py-2 md:py-3">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => startEdit(waste)}
                            className="flex items-center space-x-1 bg-[#8B7CF8] text-white rounded px-2 py-1 hover:opacity-90 text-xs"
                            title="Edit Record"
                          >
                            <Edit2 className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleUseWaste(waste)}
                            disabled={loading}
                            className="flex items-center space-x-1 bg-green-600 text-white rounded px-2 py-1 hover:bg-green-700 disabled:opacity-50 text-xs"
                            title="Mark as Used"
                          >
                            <CheckCircle className="h-3 w-3" />
                            <span>Use</span>
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="px-2 md:px-4 py-6 md:py-8 text-center text-gray-500 text-xs md:text-sm">
                    No waste records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
