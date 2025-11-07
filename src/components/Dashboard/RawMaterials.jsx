import React from 'react'
import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Save, X, ChevronDown, FileText } from 'lucide-react'
import { dbOperations } from '@/lib/supabase'

export default function RawMaterials({
  data = [],
  onRefresh = () => { },
  onQuantityUpdate = () => { }
}) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingMaterial, setEditingMaterial] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showMaterialDropdown, setShowMaterialDropdown] = useState(false)
  const [newMaterial, setNewMaterial] = useState({
    material_name: '',
    current_quantity: '',
    unit: '',
    remarks: ''
  })
  const [selectedFromDropdown, setSelectedFromDropdown] = useState('')
  const [manualInput, setManualInput] = useState('')
  const [showManualInput, setShowManualInput] = useState(false)
  const [showLogsModal, setShowLogsModal] = useState(false)
  const [selectedMaterialForLogs, setSelectedMaterialForLogs] = useState(null)
  const [materialLogs, setMaterialLogs] = useState([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [logsError, setLogsError] = useState(null)

  const handleAddMaterial = async () => {
    if (!newMaterial.material_name || !newMaterial.current_quantity || !newMaterial.unit) {
      alert('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      // ✅ Updated API call to use 'rawMaterials' table
      const { data: addedMaterial, error } = await dbOperations.addRawMaterial({
        ...newMaterial,
        current_quantity: parseFloat(newMaterial.current_quantity)
      })

      if (error) {
        throw new Error(error.message || 'Failed to add material')
      }

      // Log the purchase (new material added)
      if (addedMaterial && addedMaterial[0]) {
        await logMaterialChange(
          addedMaterial[0].id,
          newMaterial.material_name,
          0,
          parseFloat(newMaterial.current_quantity),
          'purchased',
          newMaterial.unit
        )
      }

      // Reset form
      setNewMaterial({
        material_name: '',
        current_quantity: '',
        unit: '',
        remarks: ''
      })
      setSelectedFromDropdown('')
      setManualInput('')
      setShowManualInput(false)
      setShowAddForm(false)
      setShowMaterialDropdown(false)
      onRefresh()

      alert('Material added successfully!')
    } catch (error) {
      console.error('Error adding material:', error)
      alert(`Error adding material: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleEditMaterial = async (material) => {
    if (!material.material_name || !material.current_quantity || !material.unit) {
      alert('Please fill in all required fields')
      return
    }

    // Get previous quantity before update
    const previousMaterial = data.find(m => m.id === material.id)
    const previousQuantity = previousMaterial ? parseFloat(previousMaterial.current_quantity) : 0
    const newQuantity = parseFloat(material.current_quantity)

    setLoading(true)
    try {
      // ✅ Updated API call to use 'rawMaterials' table
      const { data, error } = await dbOperations.updateRawMaterial(material.id, {
        material_name: material.material_name,
        current_quantity: newQuantity,
        unit: material.unit,
        remarks: material.remarks
      })

      if (error) {
        throw new Error(error.message || 'Failed to update material')
      }

      // Log the change
      if (previousQuantity !== newQuantity) {
        const logType = newQuantity > previousQuantity ? 'purchased' : 'removed'
        await logMaterialChange(material.id, material.material_name, previousQuantity, newQuantity, logType, material.unit)
      }

      setEditingMaterial(null)
      onRefresh()

      alert('Material updated successfully!')
    } catch (error) {
      console.error('Error updating material:', error)
      alert(`Error updating material: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteMaterial = async (materialId) => {
    if (!confirm('Are you sure you want to delete this material?')) return

    // Get material details before deletion for logging
    const materialToDelete = data.find(m => m.id === materialId)
    const previousQuantity = materialToDelete ? parseFloat(materialToDelete.current_quantity) : 0

    setLoading(true)
    try {
      // ✅ Updated API call to use 'rawMaterials' table
      const { error } = await dbOperations.deleteRawMaterial(materialId)

      if (error) {
        throw new Error(error.message || 'Failed to delete material')
      }

      // Log the removal (deletion)
      if (materialToDelete) {
        await logMaterialChange(
          materialId,
          materialToDelete.material_name,
          previousQuantity,
          0,
          'removed',
          materialToDelete.unit
        )
      }

      onRefresh()
      alert('Material deleted successfully!')
    } catch (error) {
      console.error('Error deleting material:', error)
      alert(`Error deleting material: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Add this function after handleDeleteMaterial
  const updateMaterialQuantity = async (operation, materialData) => {
    try {
      const { material_name, quantity, unit } = materialData;

      // Find the material in current data
      const material = data.find(m => m.material_name === material_name);
      if (!material) {
        throw new Error(`Material "${material_name}" not found in inventory`);
      }

      const previousQuantity = parseFloat(material.current_quantity);
      let newQuantity;
      if (operation === 'decrease') {
        newQuantity = previousQuantity - parseFloat(quantity);
        if (newQuantity < 0) {
          throw new Error(`Insufficient stock for ${material_name}. Available: ${material.current_quantity} ${material.unit}`);
        }
      } else if (operation === 'increase') {
        newQuantity = previousQuantity + parseFloat(quantity);
      } else {
        throw new Error('Invalid operation. Use "increase" or "decrease"');
      }

      // Update in database
      const { error } = await dbOperations.updateRawMaterial(material.id, {
        ...material,
        current_quantity: newQuantity
      });

      if (error) {
        throw new Error(error.message || 'Failed to update material quantity');
      }

      // Log the change
      const logType = operation === 'decrease' ? 'used' : 'purchased'
      await logMaterialChange(material.id, material_name, previousQuantity, newQuantity, logType, unit)

      // Refresh the data to show updated quantities
      onRefresh();

      console.log(`✅ ${material_name} quantity ${operation}d by ${quantity} ${unit}. New quantity: ${newQuantity}`);

    } catch (error) {
      console.error('Error updating material quantity:', error);
      throw error; // Re-throw to handle in manufacturing component
    }
  };

  // Log material changes to database
  const logMaterialChange = async (materialId, materialName, previousQuantity, currentQuantity, type, unit) => {
    try {
      const supabaseModule = await import('@/lib/supabase')
      const supabase = supabaseModule.supabase
      const quantityChange = currentQuantity - previousQuantity
      
      const { error } = await supabase
        .from('raw_material_logs')
        .insert([{
          material_id: materialId,
          material_name: materialName,
          type: type, // 'purchased', 'used', or 'removed'
          previous_quantity: previousQuantity,
          current_quantity: currentQuantity,
          quantity_change: quantityChange,
          unit: unit,
          total: currentQuantity,
          created_at: new Date().toISOString()
        }])

      if (error) {
        // Only log if it's not a missing table error (to avoid console spam)
        if (!error.message || (!error.message.includes('does not exist') && !error.message.includes('relation'))) {
          console.error('Error logging material change:', error)
        }
        // Don't throw - logging failure shouldn't break the main operation
      }
    } catch (error) {
      // Only log if it's not a missing table error
      if (!error.message || (!error.message.includes('does not exist') && !error.message.includes('relation'))) {
        console.error('Error in logMaterialChange:', error)
      }
      // Silently fail - logging is not critical
    }
  }

  // Fetch logs for a specific material
  const fetchMaterialLogs = async (materialId) => {
    setLogsLoading(true)
    setLogsError(null)
    try {
      console.log('Fetching logs for material ID:', materialId)
      const supabaseModule = await import('@/lib/supabase')
      const supabase = supabaseModule.supabase
      
      // Try with quoted table name first (in case it's case-sensitive)
      let { data: logs, error } = await supabase
        .from('raw_material_logs')
        .select('*')
        .eq('material_id', materialId)
        .order('created_at', { ascending: false })

      // If that fails, try with different table name variations
      if (error && (error.message?.includes('does not exist') || error.message?.includes('relation'))) {
        console.log('Trying alternative table name...')
        const result = await supabase
          .from('"raw_material_logs"')
          .select('*')
          .eq('material_id', materialId)
          .order('created_at', { ascending: false })
        logs = result.data
        error = result.error
      }

      console.log('Fetched logs:', logs)
      console.log('Fetch error:', error)

      if (error) {
        // Check if error is due to missing table
        if (error.message && (error.message.includes('does not exist') || error.message.includes('relation'))) {
          console.warn('raw_material_logs table does not exist')
          setLogsError('table_not_found')
          setMaterialLogs([])
          return
        }
        console.error('Error fetching logs:', error)
        setLogsError(error.message || 'Failed to fetch logs')
        setMaterialLogs([])
        return
      }

      console.log('Setting logs:', logs)
      setMaterialLogs(logs || [])
      setLogsError(null)
    } catch (error) {
      console.error('Error fetching material logs:', error)
      // If table doesn't exist or any other error
      if (error.message && (error.message.includes('does not exist') || error.message.includes('relation'))) {
        setLogsError('table_not_found')
      } else {
        setLogsError(error.message || 'Failed to fetch logs')
      }
      setMaterialLogs([])
    } finally {
      setLogsLoading(false)
    }
  }

  // Handle Logs button click
  const handleShowLogs = async (material) => {
    setSelectedMaterialForLogs(material)
    setShowLogsModal(true)
    await fetchMaterialLogs(material.id)
  }

  // Expose this function to parent component
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      window.updateRawMaterialQuantity = updateMaterialQuantity;
    }
  }, [data]);

  const startEdit = (material) => {
    setEditingMaterial({ ...material })
  }

  const cancelEdit = () => {
    setEditingMaterial(null)
  }

  const selectExistingMaterial = (materialName) => {
    setSelectedFromDropdown(materialName)
    setManualInput('')
    setShowManualInput(false)
    setNewMaterial({ ...newMaterial, material_name: materialName })
    setShowMaterialDropdown(false)
  }

  const selectAddNew = () => {
    setSelectedFromDropdown('')
    setManualInput('')
    setShowManualInput(true)
    setNewMaterial({ ...newMaterial, material_name: '' })
    setShowMaterialDropdown(false)
  }

  const handleManualInputChange = (value) => {
    setManualInput(value)
    setNewMaterial({ ...newMaterial, material_name: value })
  }

  const handleDropdownInputChange = (value) => {
    setSelectedFromDropdown(value)
    setNewMaterial({ ...newMaterial, material_name: value })
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
      <div className="p-4 sm:p-6 border-b border-gray-200 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: '#8B7CF8' }}></div>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Raw Material</h2>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-3 sm:space-y-0">
          <button
            onClick={() => setShowAddForm(true)}
            disabled={loading}
            className="flex items-center justify-center space-x-2 text-white px-4 py-2 rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 text-sm"
            style={{ backgroundColor: '#8B7CF8', width: '200px', height: '40px' }}
          >
            <Plus className="h-4 w-4 flex-shrink-0" />
            <span className="whitespace-nowrap">Add New Raw Material</span>
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {showAddForm && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="text-lg font-medium mb-4">Add New Raw Material</h3>
            <div className="space-y-4">
              {/* Material Name with Dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Material Name *
                </label>
                <div className="relative">
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="Select Material"
                      value={selectedFromDropdown}
                      onChange={(e) => handleDropdownInputChange(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      required
                    />
                    <button
                      onClick={() => setShowMaterialDropdown(!showMaterialDropdown)}
                      className="flex items-center justify-center w-10 border border-l-0 border-gray-300 rounded-r-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform ${showMaterialDropdown ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  {/* Accordion Dropdown */}
                  {showMaterialDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {/* Add New Option */}
                      <button
                        onClick={selectAddNew}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 border-b border-gray-100 font-medium text-blue-600"
                      >
                        + Add New Material
                      </button>

                      {/* Existing Materials from rawMaterials table */}
                      {data && data.length > 0 && (
                        <>
                          <div className="px-3 py-1 text-xs text-gray-500 bg-gray-50 font-medium">
                            Existing Materials
                          </div>
                          {data.map((material) => (
                            <button
                              key={material.id}
                              onClick={() => selectExistingMaterial(material.material_name)}
                              className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between"
                            >
                              <span>{material.material_name}</span>
                              <span className="text-xs text-gray-400">
                                {material.current_quantity} {material.unit}
                              </span>
                            </button>
                          ))}
                        </>
                      )}

                      {(!data || data.length === 0) && (
                        <div className="px-3 py-4 text-sm text-gray-500 text-center">
                          No existing materials
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {showManualInput && (
                  <input
                    type="text"
                    placeholder="Enter new material name..."
                    value={manualInput}
                    onChange={(e) => handleManualInputChange(e.target.value)}
                    className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                )}
              </div>

              {/* Quantity and Unit in same row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Enter quantity"
                    value={newMaterial.current_quantity}
                    onChange={(e) => setNewMaterial({ ...newMaterial, current_quantity: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unit *
                  </label>
                  <input
                    type="text"
                    placeholder="kg, liters, pieces, etc."
                    value={newMaterial.unit}
                    onChange={(e) => setNewMaterial({ ...newMaterial, unit: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    required
                  />
                </div>
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Remarks
                </label>
                <input
                  type="text"
                  placeholder="Additional notes (optional)"
                  value={newMaterial.remarks}
                  onChange={(e) => setNewMaterial({ ...newMaterial, remarks: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={handleAddMaterial}
                  disabled={loading}
                  className="flex-1 sm:flex-none sm:w-32 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
                >
                  {loading ? 'Adding...' : 'Add'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false)
                    setShowMaterialDropdown(false)
                    setSelectedFromDropdown('')
                    setManualInput('')
                    setShowManualInput(false)
                    setNewMaterial({
                      material_name: '',
                      current_quantity: '',
                      unit: '',
                      remarks: ''
                    })
                  }}
                  className="flex-1 sm:flex-none sm:w-32 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Responsive Table View */}
        <div className="overflow-x-auto border border-gray-300 rounded-lg">
          <table className="w-full min-w-[600px] border-collapse">
            <thead>
              <tr style={{ backgroundColor: '#8B7CF8' }}>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 rounded-tl-lg whitespace-nowrap">Material Name</th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Current Quantity</th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Unit</th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Remarks</th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white rounded-tr-lg whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data && data.length > 0 ? data.map((material, index) => (
                <tr
                  key={material.id}
                  className={`hover:bg-gray-50 border-b border-gray-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                    }`}
                >
                  {editingMaterial && editingMaterial.id === material.id ? (
                    <>
                      <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                        <input
                          type="text"
                          value={editingMaterial.material_name}
                          onChange={(e) => setEditingMaterial({ ...editingMaterial, material_name: e.target.value })}
                          className="w-full min-w-[100px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                        <input
                          type="number"
                          step="0.01"
                          value={editingMaterial.current_quantity}
                          onChange={(e) => setEditingMaterial({ ...editingMaterial, current_quantity: e.target.value })}
                          className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                        <input
                          type="text"
                          value={editingMaterial.unit}
                          onChange={(e) => setEditingMaterial({ ...editingMaterial, unit: e.target.value })}
                          className="w-full min-w-[60px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                        <input
                          type="text"
                          value={editingMaterial.remarks || ''}
                          onChange={(e) => setEditingMaterial({ ...editingMaterial, remarks: e.target.value })}
                          className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-2 md:px-4 py-2 md:py-3">
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleEditMaterial(editingMaterial)}
                            disabled={loading}
                            className="flex items-center justify-center bg-green-600 text-white rounded text-xs hover:bg-green-700 disabled:opacity-50 w-14 h-8"
                          >
                            <Save className="h-3 w-3" />
                            <span className="hidden sm:inline ml-1">Save</span>
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="flex items-center justify-center bg-gray-500 text-white rounded text-xs hover:bg-gray-600 w-14 h-8"
                          >
                            <X className="h-3 w-3" />
                            <span className="hidden sm:inline ml-1">Cancel</span>
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm font-medium text-gray-900 border-r border-gray-200">{material.material_name}</td>
                      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">{material.current_quantity}</td>
                      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">{material.unit}</td>
                      <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">{material.remarks || '-'}</td>
                      <td className="px-2 md:px-4 py-2 md:py-3">
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleShowLogs(material)}
                            className="flex items-center justify-center bg-blue-600 text-white rounded text-xs hover:bg-blue-700 w-14 h-8"
                            title="View Logs"
                          >
                            <FileText className="h-3 w-3" />
                            <span className="hidden sm:inline ml-1">Logs</span>
                          </button>
                          <button
                            onClick={() => startEdit(material)}
                            className="flex items-center justify-center text-white rounded text-xs hover:opacity-90 w-14 h-8"
                            style={{ backgroundColor: '#8B7CF8' }}
                          >
                            <Edit2 className="h-3 w-3" />
                            <span className="hidden sm:inline ml-1">Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteMaterial(material.id)}
                            disabled={loading}
                            className="flex items-center justify-center bg-red-600 text-white rounded text-xs hover:bg-red-700 disabled:opacity-50 w-14 h-8"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span className="hidden sm:inline ml-1">Delete</span>
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="px-2 md:px-4 py-6 md:py-8 text-center text-gray-500 text-xs md:text-sm">
                    No raw materials found. Add some materials to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Logs Modal */}
      {showLogsModal && selectedMaterialForLogs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-white/10" onClick={() => {
          setShowLogsModal(false)
          setSelectedMaterialForLogs(null)
          setMaterialLogs([])
        }}>
          <div className="bg-white rounded-2xl shadow-xl max-w-5xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header - Matching Dashboard Style */}
            <div className="p-4 sm:p-6 border-b border-gray-200" style={{ background: 'linear-gradient(135deg, #8B7CF8 0%, #A78BFA 100%)' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 rounded-full flex-shrink-0 bg-white"></div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-white">
                      Material Logs - {selectedMaterialForLogs.material_name}
                    </h3>
                    <p className="text-sm text-white/90 mt-1">
                      Current Quantity: {selectedMaterialForLogs.current_quantity} {selectedMaterialForLogs.unit}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowLogsModal(false)
                    setSelectedMaterialForLogs(null)
                    setMaterialLogs([])
                  }}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-white" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50">
              {logsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8B7CF8]"></div>
                </div>
              ) : materialLogs && materialLogs.length > 0 ? (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr style={{ backgroundColor: '#8B7CF8' }}>
                          <th className="px-3 sm:px-4 py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 rounded-tl-lg whitespace-nowrap">Type</th>
                          <th className="px-3 sm:px-4 py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Time</th>
                          <th className="px-3 sm:px-4 py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Previous</th>
                          <th className="px-3 sm:px-4 py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Current</th>
                          <th className="px-3 sm:px-4 py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Quantity</th>
                          <th className="px-3 sm:px-4 py-3 text-left text-xs sm:text-sm font-medium text-white rounded-tr-lg whitespace-nowrap">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {materialLogs.map((log, index) => {
                          // Calculate quantity change: previous - current = quantity (as per requirement)
                          // But display it as the difference (current - previous) for clarity
                          const quantityChange = log.quantity_change !== undefined 
                            ? log.quantity_change 
                            : (log.current_quantity - log.previous_quantity)
                          
                          const typeColors = {
                            purchased: 'bg-green-100 text-green-800',
                            used: 'bg-orange-100 text-orange-800',
                            removed: 'bg-red-100 text-red-800'
                          }
                          const typeLabels = {
                            purchased: 'Purchased',
                            used: 'Used',
                            removed: 'Removed'
                          }
                          
                          return (
                            <tr 
                              key={log.id || index} 
                              className={`hover:bg-gray-50 border-b border-gray-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                            >
                              <td className="px-3 sm:px-4 py-3 text-xs sm:text-sm border-r border-gray-200">
                                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${typeColors[log.type] || 'bg-gray-100 text-gray-800'}`}>
                                  {typeLabels[log.type] || log.type}
                                </span>
                              </td>
                              <td className="px-3 sm:px-4 py-3 text-xs sm:text-sm text-gray-700 border-r border-gray-200">
                                {new Date(log.created_at).toLocaleString('en-GB', {
                                  year: 'numeric',
                                  month: '2-digit',
                                  day: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit'
                                })}
                              </td>
                              <td className="px-3 sm:px-4 py-3 text-xs sm:text-sm text-gray-900 font-medium border-r border-gray-200">
                                {parseFloat(log.previous_quantity).toLocaleString('en-IN', { maximumFractionDigits: 2 })} {log.unit || selectedMaterialForLogs.unit}
                              </td>
                              <td className="px-3 sm:px-4 py-3 text-xs sm:text-sm text-gray-900 font-medium border-r border-gray-200">
                                {parseFloat(log.current_quantity).toLocaleString('en-IN', { maximumFractionDigits: 2 })} {log.unit || selectedMaterialForLogs.unit}
                              </td>
                              <td className="px-3 sm:px-4 py-3 text-xs sm:text-sm font-medium border-r border-gray-200">
                                <span className={quantityChange >= 0 ? 'text-green-600' : 'text-red-600'}>
                                  {quantityChange >= 0 ? '+' : ''}{parseFloat(quantityChange).toLocaleString('en-IN', { maximumFractionDigits: 2 })} {log.unit || selectedMaterialForLogs.unit}
                                </span>
                              </td>
                              <td className="px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold text-gray-900">
                                {parseFloat(log.total || log.current_quantity).toLocaleString('en-IN', { maximumFractionDigits: 2 })} {log.unit || selectedMaterialForLogs.unit}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : logsError === 'table_not_found' ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                  <p className="text-sm font-medium text-gray-800 mb-2">Logs table not found</p>
                  <p className="text-xs text-gray-600 mb-4">
                    The raw_material_logs table needs to be created in Supabase.
                  </p>
                  <p className="text-xs text-gray-500 mb-2">
                    Material ID: {selectedMaterialForLogs?.id} | Check browser console for details
                  </p>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-left max-w-2xl mx-auto">
                    <p className="text-xs font-medium text-gray-700 mb-2">Run this SQL in Supabase SQL Editor:</p>
                    <pre className="text-xs bg-gray-800 text-green-400 p-3 rounded overflow-x-auto">
{`CREATE TABLE public.raw_material_logs (
  id SERIAL PRIMARY KEY,
  material_id INTEGER NOT NULL,
  material_name VARCHAR NOT NULL,
  type VARCHAR NOT NULL,
  previous_quantity NUMERIC NOT NULL,
  current_quantity NUMERIC NOT NULL,
  quantity_change NUMERIC NOT NULL,
  unit VARCHAR NOT NULL,
  total NUMERIC NOT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT raw_material_logs_material_id_fkey 
    FOREIGN KEY (material_id) 
    REFERENCES public."rawMaterials"(id) 
    ON DELETE CASCADE
);

CREATE INDEX idx_raw_material_logs_material_id 
  ON public.raw_material_logs(material_id);

CREATE INDEX idx_raw_material_logs_created_at 
  ON public.raw_material_logs(created_at DESC);`}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                  <p className="text-sm">No logs found for this material</p>
                  <p className="text-xs text-gray-400 mt-2">
                    Material ID: {selectedMaterialForLogs?.id} | Logs count: {materialLogs?.length || 0}
                  </p>
                  {logsError && (
                    <p className="text-xs text-red-500 mt-2">Error: {logsError}</p>
                  )}
                  <p className="text-xs text-blue-500 mt-4">
                    💡 Tip: Logs are created automatically when materials are added, updated, used, or deleted.
                    <br />
                    If the table exists but no logs appear, check the browser console for details.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-6 border-t border-gray-200 bg-white flex justify-end">
              <button
                onClick={() => {
                  setShowLogsModal(false)
                  setSelectedMaterialForLogs(null)
                  setMaterialLogs([])
                }}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 text-sm font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}