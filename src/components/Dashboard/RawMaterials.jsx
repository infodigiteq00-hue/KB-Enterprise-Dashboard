import React from 'react'
import { useState } from 'react'
import { Plus, Edit2, Trash2, Save, X, ChevronDown } from 'lucide-react'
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

  const handleAddMaterial = async () => {
    if (!newMaterial.material_name || !newMaterial.current_quantity || !newMaterial.unit) {
      alert('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      // ✅ Updated API call to use 'rawMaterials' table
      const { data, error } = await dbOperations.addRawMaterial({
        ...newMaterial,
        current_quantity: parseFloat(newMaterial.current_quantity)
      })

      if (error) {
        throw new Error(error.message || 'Failed to add material')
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

    setLoading(true)
    try {
      // ✅ Updated API call to use 'rawMaterials' table
      const { data, error } = await dbOperations.updateRawMaterial(material.id, {
        material_name: material.material_name,
        current_quantity: parseFloat(material.current_quantity),
        unit: material.unit,
        remarks: material.remarks
      })

      if (error) {
        throw new Error(error.message || 'Failed to update material')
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

    setLoading(true)
    try {
      // ✅ Updated API call to use 'rawMaterials' table
      const { error } = await dbOperations.deleteRawMaterial(materialId)

      if (error) {
        throw new Error(error.message || 'Failed to delete material')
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

      let newQuantity;
      if (operation === 'decrease') {
        newQuantity = parseFloat(material.current_quantity) - parseFloat(quantity);
        if (newQuantity < 0) {
          throw new Error(`Insufficient stock for ${material_name}. Available: ${material.current_quantity} ${material.unit}`);
        }
      } else if (operation === 'increase') {
        newQuantity = parseFloat(material.current_quantity) + parseFloat(quantity);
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

      // Refresh the data to show updated quantities
      onRefresh();

      console.log(`✅ ${material_name} quantity ${operation}d by ${quantity} ${unit}. New quantity: ${newQuantity}`);

    } catch (error) {
      console.error('Error updating material quantity:', error);
      throw error; // Re-throw to handle in manufacturing component
    }
  };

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
    </div>
  )
}