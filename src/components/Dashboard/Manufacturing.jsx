"use client";
import React from 'react';
import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, ChevronDown, AlertTriangle } from 'lucide-react';
import { dbOperations } from '@/lib/supabase';

export default function Manufacturing({ rawMaterialsData = [], onProductAdd = () => { }, onWasteAdd, onRawMaterialUpdate = () => { } }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [showBrandDropdown, setShowBrandDropdown] = useState(false);
  const [showMaterialDropdown, setShowMaterialDropdown] = useState({});
  const [showManualBrandInput, setShowManualBrandInput] = useState(false);
  const [showManualProductInput, setShowManualProductInput] = useState(false);
  const [selectedBrandFromDropdown, setSelectedBrandFromDropdown] = useState('');
  const [manualBrandInput, setManualBrandInput] = useState('');
  const [selectedProductFromDropdown, setSelectedProductFromDropdown] = useState('');
  const [manualProductInput, setManualProductInput] = useState('');
  const [insufficientStock, setInsufficientStock] = useState([]);
  const [newBrands, setNewBrands] = useState([]); // Track newly added brands (not yet saved to DB)
  const [newProducts, setNewProducts] = useState([]); // Track newly added products (not yet saved to DB)
  const [newRecord, setNewRecord] = useState({
    brand_name: '',
    product_name: '',
    raw_materials: [{ material_name: '', quantity: '', unit: '', remarks: '' }],
    total_waste: '',
    waste_reason: '',
    manufactured_pieces: [{ length_size: '', quantity: '', unit: 'm' }],
    date: new Date().toISOString().split('T')[0]
  });

  // Load data from CSV-like structure
  useEffect(() => {
    fetchManufacturingData();
  }, []);

  // Real-time stock validation whenever raw materials change
  useEffect(() => {
    if (showAddForm) {
      validateStock();
    }
  }, [newRecord.raw_materials, rawMaterialsData, showAddForm]);

  const fetchManufacturingData = async () => {
    setLoading(true);
    try {
      const { data: manufacturingData, error } = await dbOperations.getManufacturingRecords();

      if (error) {
        console.error('Error fetching manufacturing data from Supabase:', error);
        setData([]);
        return;
      }

      if (manufacturingData && manufacturingData.length > 0) {
        // Convert Supabase data to component format
        const formattedData = manufacturingData.map(item => {
          // Parse JSON fields safely
          let rawMaterials = [];
          let manufacturedPieces = [];

          try {
            if (item.raw_materials_used) {
              rawMaterials = typeof item.raw_materials_used === 'string'
                ? JSON.parse(item.raw_materials_used)
                : item.raw_materials_used;
            }
          } catch (e) {
            console.warn('Failed to parse raw_materials_used for record:', item.id);
            rawMaterials = [];
          }

          try {
            if (item.manufactured_pieces) {
              manufacturedPieces = typeof item.manufactured_pieces === 'string'
                ? JSON.parse(item.manufactured_pieces)
                : item.manufactured_pieces;
            }
          } catch (e) {
            console.warn('Failed to parse manufactured_pieces for record:', item.id);
            manufacturedPieces = [];
          }

          return {
            id: item.id,
            brand_name: item.brand_name,
            product_name: item.product_name,
            total_raw_material: parseFloat(item.total_used_raw_material) || 0,
            total_waste: parseFloat(item.total_manufacturing_waste) || 0,
            total_manufactured: manufacturedPieces.reduce((sum, piece) =>
              sum + (parseInt(piece.pieces) || 0), 0
            ),
            date: item.date,
            manufacturing_raw_materials: rawMaterials.map(material => ({
              material_name: material.name || '',
              quantity: material.qty || '',
              unit: material.unit || '',
              remarks: item.remarks || ''
            })),
            manufactured_pieces: manufacturedPieces.map(piece => ({
              length_size: piece.length || '',
              quantity: piece.pieces || '',
              unit: piece.unit || 'meters'
            }))
          };
        });

        setData(formattedData);
        console.log('Manufacturing data loaded from Supabase:', formattedData);
      } else {
        setData([]);
        console.log('No manufacturing records found in Supabase');
      }
    } catch (error) {
      console.error('Error loading manufacturing data:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };



  // Check if there's sufficient stock for a material
  const checkStock = (materialName, requiredQuantity, unit) => {
    const material = rawMaterialsData.find(m => m.material_name === materialName);
    if (!material) return { sufficient: false, available: 0, required: requiredQuantity };

    const available = parseFloat(material.current_quantity) || 0;
    const required = parseFloat(requiredQuantity) || 0;

    return {
      sufficient: available >= required,
      available,
      required,
      unit: material.unit
    };
  };

  // Validate stock before manufacturing
  const validateStock = () => {
    const insufficient = [];

    newRecord.raw_materials.forEach((material, index) => {
      if (material.material_name && material.quantity) {
        const stockCheck = checkStock(material.material_name, material.quantity, material.unit);
        if (!stockCheck.sufficient) {
          insufficient.push({
            index,
            materialName: material.material_name,
            required: stockCheck.required,
            available: stockCheck.available,
            unit: stockCheck.unit
          });
        }
      }
    });

    setInsufficientStock(insufficient);
    return insufficient.length === 0;
  };

  // Get unique values for dropdowns (include newly added brands/products)
  const uniqueBrands = [...new Set([...data.map(item => item.brand_name).filter(Boolean), ...newBrands])];
  const uniqueProducts = [...new Set([...data.map(item => item.product_name).filter(Boolean), ...newProducts])];
  const uniqueMaterials = [...new Set(rawMaterialsData.map(item => item.material_name).filter(Boolean))];

  const addRawMaterial = () => {
    setNewRecord({
      ...newRecord,
      raw_materials: [...newRecord.raw_materials, { material_name: '', quantity: '', unit: '', remarks: '' }]
    });
  };

  const removeRawMaterial = (index) => {
    const updatedMaterials = newRecord.raw_materials.filter((_, i) => i !== index);
    setNewRecord({ ...newRecord, raw_materials: updatedMaterials });
  };

  const updateRawMaterial = (index, field, value) => {
    const updatedMaterials = [...newRecord.raw_materials];
    updatedMaterials[index][field] = value;

    if (field === 'material_name') {
      const material = rawMaterialsData.find(m => m.material_name === value);
      if (material) {
        updatedMaterials[index]['unit'] = material.unit;
      }
    }

    setNewRecord({ ...newRecord, raw_materials: updatedMaterials });
  };

  const addManufacturedPiece = () => {
    setNewRecord({
      ...newRecord,
      manufactured_pieces: [...newRecord.manufactured_pieces, { length_size: '', quantity: '', unit: 'm' }]
    });
  };

  const removeManufacturedPiece = (index) => {
    const updatedPieces = newRecord.manufactured_pieces.filter((_, i) => i !== index);
    setNewRecord({ ...newRecord, manufactured_pieces: updatedPieces });
  };

  const updateManufacturedPiece = (index, field, value) => {
    const updatedPieces = [...newRecord.manufactured_pieces];
    updatedPieces[index][field] = value;
    setNewRecord({ ...newRecord, manufactured_pieces: updatedPieces });
  };

  // Fixed handleAddRecord function
  const handleAddRecord = async () => {
    if (!newRecord.brand_name || !newRecord.product_name) {
      alert('Please fill in brand name and product name');
      return;
    }

    // Validate stock before proceeding
    if (!validateStock()) {
      alert('Insufficient stock for some materials. Please check the alerts above and reduce quantities or add more stock first.');
      return;
    }

    setLoading(true);
    try {
      const validMaterials = newRecord.raw_materials.filter(material =>
        material.material_name && material.quantity
      );

      const validPieces = newRecord.manufactured_pieces.filter(piece =>
        piece.length_size && piece.quantity
      );

      const totalManufactured = validPieces.reduce((sum, piece) =>
        sum + (parseInt(piece.quantity) || 0), 0
      );

      const totalRawMaterial = validMaterials.reduce((sum, material) =>
        sum + (parseFloat(material.quantity) || 0), 0
      );

      // Generate a unique ID for the manufacturing record
      const manufacturingId = `MFG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      // Prepare data for Supabase with explicit ID
      const manufacturingRecord = {
        id: manufacturingId,
        brand_name: newRecord.brand_name,
        product_name: newRecord.product_name,
        total_used_raw_material: totalRawMaterial,
        remarks: validMaterials.map(m => m.remarks).filter(Boolean).join('; ') || '',
        total_manufacturing_waste: parseFloat(newRecord.total_waste) || 0,
        date: newRecord.date,
        raw_materials_used: JSON.stringify(validMaterials.map(m => ({
          qty: parseFloat(m.quantity),
          name: m.material_name,
          unit: m.unit
        }))),
        manufactured_pieces: JSON.stringify(validPieces.map(p => ({
          unit: p.unit,
          length: parseFloat(p.length_size),
          pieces: parseInt(p.quantity)
        })))
      };

      console.log('Adding manufacturing record to Supabase:', manufacturingRecord);

      // Save to Supabase with explicit ID
      const { data: savedRecord, error } = await dbOperations.addManufacturingRecord(manufacturingRecord);

      if (error) {
        console.error('Supabase error details:', error);
        throw new Error('Failed to save manufacturing record: ' + (error.message || 'Unknown error'));
      }

      console.log('Successfully saved to Supabase:', savedRecord);

      // Update raw materials quantities in Supabase
      for (const material of validMaterials) {
        if (material.material_name && material.quantity) {
          try {
            const { error: updateError } = await dbOperations.updateRawMaterialQuantity(
              material.material_name,
              -parseFloat(material.quantity)
            );

            if (updateError) {
              console.error(`Error updating ${material.material_name}:`, updateError);
            }

            await onRawMaterialUpdate('decrease', {
              material_name: material.material_name,
              quantity: parseFloat(material.quantity),
              unit: material.unit
            });
          } catch (error) {
            console.error(`Failed to update raw material ${material.material_name}:`, error);
          }
        }
      }

      // Add manufactured products to inventory in Supabase
      // for (const piece of validPieces) {
      //   if (piece.length_size && piece.quantity) {
      //     try {
      //       const { error: addError } = await dbOperations.addManufacturedProduct({
      //         brand_name: newRecord.brand_name,
      //         product_name: newRecord.product_name,
      //         available_length: parseFloat(piece.length_size),
      //         price_per_meter: 0
      //       });

      //       if (addError) {
      //         console.error('Error adding product to inventory:', addError);
      //       }

      //       onProductAdd({
      //         brand_name: newRecord.brand_name,
      //         product_name: newRecord.product_name,
      //         available_length: parseFloat(piece.length_size),
      //         price_per_meter: 0
      //       });
      //     } catch (error) {
      //       console.error('Failed to add manufactured product:', error);
      //     }
      //   }
      // }
      if (validPieces.length > 0) {
        try {
          const { error: addError } = await dbOperations.addManufacturedProductsAsIndividualPieces({
            id: manufacturingId,
            brand_name: newRecord.brand_name,
            product_name: newRecord.product_name,
            manufactured_pieces: validPieces,
            price_per_meter: 0
          });

          if (addError) {
            console.error('Error adding individual pieces to inventory:', addError);
          } else {
            console.log(`✅ Successfully added ${validPieces.reduce((sum, p) => sum + parseInt(p.quantity), 0)} individual pieces to inventory`);

            // Call parent callback once with all pieces data
            onProductAdd({
              brand_name: newRecord.brand_name,
              product_name: newRecord.product_name,
              manufactured_pieces: validPieces,
              total_pieces: validPieces.reduce((sum, p) => sum + parseInt(p.quantity), 0),
              price_per_meter: 0
            });
          }
        } catch (error) {
          console.error('Failed to add manufactured products as individual pieces:', error);
        }
      }

      // Add waste record if applicable in Supabase
      if (newRecord.total_waste > 0) {
        try {
          const { error: wasteError } = await dbOperations.addWasteRecord({
            date: newRecord.date,
            product_name: newRecord.product_name,
            quantity: parseFloat(newRecord.total_waste),
            reason: newRecord.waste_reason || 'Normal production waste during manufacturing process'
          });

          if (wasteError) {
            console.error('Error adding waste record:', wasteError);
          }

          onWasteAdd({
            date: newRecord.date,
            product_name: newRecord.product_name,
            quantity: parseFloat(newRecord.total_waste),
            reason: newRecord.waste_reason || 'Normal production waste during manufacturing process'
          });
        } catch (error) {
          console.error('Failed to add waste record:', error);
        }
      }

      // Refresh data from Supabase
      await fetchManufacturingData();

      // Reset form
      resetForm();

      alert('Manufacturing record added successfully!');
    } catch (error) {
      console.error('Error in manufacturing process:', error);
      alert('Error during manufacturing process: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Fixed handleEditRecord function
  const handleEditRecord = async (record) => {
    if (!record.brand_name || !record.product_name) {
      alert('Please fill in brand name and product name');
      return;
    }

    setLoading(true);
    try {
      // Update record in Supabase
      const { data: updatedRecord, error } = await dbOperations.updateManufacturingRecord(record.id, {
        brand_name: record.brand_name,
        product_name: record.product_name,
        total_used_raw_material: record.total_raw_material,
        total_manufacturing_waste: record.total_waste,
        date: record.date
      });

      if (error) {
        throw new Error('Failed to update record: ' + error.message);
      }

      // Refresh data from Supabase
      await fetchManufacturingData();
      setEditingRecord(null);
      alert('Record updated successfully!');
      console.log('Updated manufacturing record in Supabase:', record.id);
    } catch (error) {
      console.error('Error updating manufacturing record:', error);
      alert('Error updating record: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Fixed handleDeleteRecord function
  const handleDeleteRecord = async (recordId) => {
    if (!confirm('Are you sure you want to delete this manufacturing record?')) return;

    setLoading(true);
    try {
      // Delete from Supabase
      const { error } = await dbOperations.deleteManufacturingRecord(recordId);
      if (error) {
        throw new Error('Failed to delete record: ' + error.message);
      }

      // Refresh data from Supabase
      await fetchManufacturingData();
      alert('Record deleted successfully!');
      console.log('Deleted manufacturing record from Supabase:', recordId);
    } catch (error) {
      console.error('Error deleting record:', error);
      alert('Error deleting record: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setNewRecord({
      brand_name: '',
      product_name: '',
      raw_materials: [{ material_name: '', quantity: '', unit: '', remarks: '' }],
      total_waste: '',
      waste_reason: '',
      manufactured_pieces: [{ length_size: '', quantity: '', unit: 'm' }],
      date: new Date().toISOString().split('T')[0]
    });

    setSelectedBrandFromDropdown('');
    setManualBrandInput('');
    setShowManualBrandInput(false);
    setSelectedProductFromDropdown('');
    setManualProductInput('');
    setShowManualProductInput(false);
    setShowAddForm(false);
    setShowBrandDropdown(false);
    setShowProductDropdown(false);
    setShowMaterialDropdown({});
    setInsufficientStock([]);
    // Note: We don't reset newBrands and newProducts here so they persist for the session
  };

  const startEdit = (record) => {
    setEditingRecord({ ...record });
  };

  const cancelEdit = () => {
    setEditingRecord(null);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  // Brand dropdown functions
  const selectExistingBrand = (brandName) => {
    setSelectedBrandFromDropdown(brandName);
    setManualBrandInput('');
    setShowManualBrandInput(false);
    setNewRecord({ ...newRecord, brand_name: brandName });
    setShowBrandDropdown(false);
  };

  const selectAddNewBrand = () => {
    setSelectedBrandFromDropdown('');
    setManualBrandInput('');
    setShowManualBrandInput(true);
    setNewRecord({ ...newRecord, brand_name: '' });
    setShowBrandDropdown(false);
  };

  const handleManualBrandInputChange = (value) => {
    setManualBrandInput(value);
    setNewRecord({ ...newRecord, brand_name: value });
  };

  const handleBrandDropdownInputChange = (value) => {
    setSelectedBrandFromDropdown(value);
    setNewRecord({ ...newRecord, brand_name: value });
  };

  // Add new brand immediately
  const handleAddNewBrand = () => {
    if (manualBrandInput.trim()) {
      const brandName = manualBrandInput.trim();
      // Check if brand already exists in data or newBrands
      const existingBrands = [...new Set(data.map(item => item.brand_name).filter(Boolean))];
      // Add to newBrands array if not already exists
      if (!newBrands.includes(brandName) && !existingBrands.includes(brandName)) {
        setNewBrands([...newBrands, brandName]);
      }
      // Immediately select the newly added brand
      selectExistingBrand(brandName);
    }
  };

  // Product dropdown functions
  const selectExistingProduct = (productName) => {
    setSelectedProductFromDropdown(productName);
    setManualProductInput('');
    setShowManualProductInput(false);
    setNewRecord({ ...newRecord, product_name: productName });
    setShowProductDropdown(false);
  };

  const selectAddNewProduct = () => {
    setSelectedProductFromDropdown('');
    setManualProductInput('');
    setShowManualProductInput(true);
    setNewRecord({ ...newRecord, product_name: '' });
    setShowProductDropdown(false);
  };

  const handleManualProductInputChange = (value) => {
    setManualProductInput(value);
    setNewRecord({ ...newRecord, product_name: value });
  };

  const handleProductDropdownInputChange = (value) => {
    setSelectedProductFromDropdown(value);
    setNewRecord({ ...newRecord, product_name: value });
  };

  // Add new product immediately
  const handleAddNewProduct = () => {
    if (manualProductInput.trim()) {
      const productName = manualProductInput.trim();
      // Check if product already exists in data or newProducts
      const existingProducts = [...new Set(data.map(item => item.product_name).filter(Boolean))];
      // Add to newProducts array if not already exists
      if (!newProducts.includes(productName) && !existingProducts.includes(productName)) {
        setNewProducts([...newProducts, productName]);
      }
      // Immediately select the newly added product
      selectExistingProduct(productName);
    }
  };

  const toggleMaterialDropdown = (index) => {
    setShowMaterialDropdown(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const selectExistingMaterial = (index, materialName) => {
    updateRawMaterial(index, 'material_name', materialName);
    setShowMaterialDropdown(prev => ({ ...prev, [index]: false }));
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 mx-auto">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-4 h-4 rounded-full flex-shrink-0 bg-[#8B7CF8]"></div>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Manufacturing Process</h2>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 sm:p-6">
        {/* Add New Record Button */}
        <div className="flex justify-end mb-6">
          <button
            onClick={() => setShowAddForm(true)}
            disabled={loading}
            className="flex items-center space-x-2 bg-[#8B7CF8] text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 text-xs sm:text-sm font-medium hover:bg-[#7B6CF8]"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Record</span>
          </button>
        </div>

        {/* Add Form - Using your existing form structure */}
        {showAddForm && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="text-base sm:text-lg font-medium mb-4 text-gray-800">Add New Manufacturing Record</h3>

            {insufficientStock.length > 0 && (
              <div className="mb-4 p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                <div className="flex items-center space-x-2 mb-3">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <span className="text-sm font-bold text-red-800">⚠️ INSUFFICIENT STOCK - CANNOT PROCEED</span>
                </div>
                <div className="space-y-2">
                  {insufficientStock.map((item, index) => (
                    <div key={index} className="text-sm text-red-700 bg-red-100 p-2 rounded border-l-4 border-red-500">
                      <strong>{item.materialName}:</strong> You need <strong>{item.required} {item.unit}</strong>, but only <strong>{item.available} {item.unit}</strong> is available in stock.
                      <br />
                      <span className="text-red-600 font-medium">Please reduce quantity to {item.available} {item.unit} or add more stock first.</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              {/* Brand Name and Product Name Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {/* Brand Name Dropdown */}
                <div className="space-y-1">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700">Brand Name *</label>
                  <div className="relative">
                    <div className="flex">
                      <input
                        type="text"
                        placeholder="Select or enter brand"
                        value={selectedBrandFromDropdown}
                        onChange={(e) => handleBrandDropdownInputChange(e.target.value)}
                        className="flex-1 min-w-0 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] text-xs sm:text-sm"
                        required
                      />
                      <button
                        onClick={() => setShowBrandDropdown(!showBrandDropdown)}
                        className="px-2 sm:px-3 py-1.5 sm:py-2 border border-l-0 border-gray-300 rounded-r-lg bg-gray-50 hover:bg-gray-100"
                      >
                        <ChevronDown className={`h-3 w-3 sm:h-4 sm:w-4 text-gray-500 transition-transform ${showBrandDropdown ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                    {showBrandDropdown && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                        <button
                          onClick={selectAddNewBrand}
                          className="w-full px-3 py-2 text-left text-xs sm:text-sm hover:bg-blue-50 border-b border-gray-100 font-medium text-black"
                        >
                          + Add New Brand
                        </button>
                        {uniqueBrands.length > 0 && (
                          <>
                            <div className="px-3 py-1 text-xs text-gray-500 bg-gray-50 font-medium">
                              Existing Brands
                            </div>
                            {uniqueBrands.map((brand, index) => (
                              <button
                                key={index}
                                onClick={() => selectExistingBrand(brand)}
                                className="w-full px-3 py-2 text-left text-xs sm:text-sm hover:bg-gray-50"
                              >
                                {brand}
                              </button>
                            ))}
                          </>
                        )}
                      </div>
                    )}
                    {showManualBrandInput && (
                      <div className="mt-2 flex space-x-2">
                        <input
                          type="text"
                          placeholder="Enter new brand name..."
                          value={manualBrandInput}
                          onChange={(e) => handleManualBrandInputChange(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddNewBrand();
                            }
                          }}
                          className="flex-1 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] text-xs sm:text-sm"
                        />
                        <button
                          onClick={handleAddNewBrand}
                          disabled={!manualBrandInput.trim()}
                          className="px-3 sm:px-4 py-1.5 sm:py-2 bg-[#8B7CF8] text-white rounded-lg hover:bg-[#7B6CF8] disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm font-medium transition-colors"
                        >
                          Add
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Product Name Dropdown */}
                <div className="space-y-1">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700">Product Name *</label>
                  <div className="relative">
                    <div className="flex">
                      <input
                        type="text"
                        placeholder="Select or enter product"
                        value={selectedProductFromDropdown}
                        onChange={(e) => handleProductDropdownInputChange(e.target.value)}
                        className="flex-1 min-w-0 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] text-xs sm:text-sm"
                        required
                      />
                      <button
                        onClick={() => setShowProductDropdown(!showProductDropdown)}
                        className="px-2 sm:px-3 py-1.5 sm:py-2 border border-l-0 border-gray-300 rounded-r-lg bg-gray-50 hover:bg-gray-100"
                      >
                        <ChevronDown className={`h-3 w-3 sm:h-4 sm:w-4 text-gray-500 transition-transform ${showProductDropdown ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                    {showProductDropdown && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                        <button
                          onClick={selectAddNewProduct}
                          className="w-full px-3 py-2 text-left text-xs sm:text-sm hover:bg-blue-50 border-b border-gray-100 font-medium text-black"
                        >
                          + Add New Product
                        </button>
                        {uniqueProducts.length > 0 && (
                          <>
                            <div className="px-3 py-1 text-xs text-gray-500 bg-gray-50 font-medium">
                              Existing Products
                            </div>
                            {uniqueProducts.map((product, index) => (
                              <button
                                key={index}
                                onClick={() => selectExistingProduct(product)}
                                className="w-full px-3 py-2 text-left text-xs sm:text-sm hover:bg-gray-50"
                              >
                                {product}
                              </button>
                            ))}
                          </>
                        )}
                      </div>
                    )}
                    {showManualProductInput && (
                      <div className="mt-2 flex space-x-2">
                        <input
                          type="text"
                          placeholder="Enter new product name..."
                          value={manualProductInput}
                          onChange={(e) => handleManualProductInputChange(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddNewProduct();
                            }
                          }}
                          className="flex-1 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] text-xs sm:text-sm"
                        />
                        <button
                          onClick={handleAddNewProduct}
                          disabled={!manualProductInput.trim()}
                          className="px-3 sm:px-4 py-1.5 sm:py-2 bg-[#8B7CF8] text-white rounded-lg hover:bg-[#7B6CF8] disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm font-medium transition-colors"
                        >
                          Add
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Raw Materials Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700">Raw Materials</label>
                  <button
                    onClick={addRawMaterial}
                    className="flex items-center space-x-1 bg-[#8B7CF8] text-white px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm hover:bg-[#7B6CF8]"
                  >
                    <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span>Add</span>
                  </button>
                </div>
                <div className="space-y-3">
                  {newRecord.raw_materials.map((material, index) => {
                    const isInsufficient = insufficientStock.some(item => item.index === index);

                    return (
                      <div key={index} className={`grid grid-cols-1 sm:grid-cols-4 gap-3 p-3 border-2 rounded-lg ${isInsufficient ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white'}`}>
                        <div className="relative">
                          <div className="flex">
                            <input
                              type="text"
                              placeholder="Material Name"
                              value={material.material_name}
                              onChange={(e) => updateRawMaterial(index, 'material_name', e.target.value)}
                              className={`flex-1 min-w-0 px-2 sm:px-3 py-1.5 sm:py-2 border rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] ${isInsufficient ? 'border-red-400' : 'border-gray-300'}`}
                            />
                            <button
                              onClick={() => toggleMaterialDropdown(index)}
                              className={`px-2 sm:px-3 py-1.5 sm:py-2 border border-l-0 rounded-r-lg bg-gray-50 hover:bg-gray-100 ${isInsufficient ? 'border-red-400' : 'border-gray-300'}`}
                            >
                              <ChevronDown className={`h-3 w-3 sm:h-4 sm:w-4 text-gray-500 transition-transform ${showMaterialDropdown[index] ? 'rotate-180' : ''}`} />
                            </button>
                          </div>
                          {showMaterialDropdown[index] && (
                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                              {/* <button
                                onClick={() => selectExistingMaterial(index, '')}
                                className="w-full px-3 py-2 text-left text-xs sm:text-sm hover:bg-blue-50 border-b border-gray-100 font-medium text-black"
                              >
                                + Add New Material
                              </button> */}
                              {uniqueMaterials.length > 0 && (
                                <>
                                  <div className="px-3 py-1 text-xs text-gray-500 bg-gray-50 font-medium">
                                    Existing Materials
                                  </div>
                                  {uniqueMaterials.map((matName, matIndex) => (
                                    <button
                                      key={matIndex}
                                      onClick={() => selectExistingMaterial(index, matName)}
                                      className="w-full px-3 py-2 text-left text-xs sm:text-sm hover:bg-gray-50"
                                    >
                                      {matName}
                                    </button>
                                  ))}
                                </>
                              )}
                              {uniqueMaterials.length === 0 && (
                                <div className="px-3 py-4 text-xs sm:text-sm text-gray-500 text-center">
                                  No materials added in Raw Material table
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Quantity"
                          value={material.quantity}
                          onChange={(e) => updateRawMaterial(index, 'quantity', e.target.value)}
                          className={`px-2 sm:px-3 py-1.5 sm:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] ${isInsufficient ? 'border-red-400' : 'border-gray-300'}`}
                        />
                        <input
                          type="text"
                          placeholder="Unit (kg, liter)"
                          value={material.unit}
                          onChange={(e) => updateRawMaterial(index, 'unit', e.target.value)}
                          className={`px-2 sm:px-3 py-1.5 sm:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] ${isInsufficient ? 'border-red-400' : 'border-gray-300'}`}
                        />
                        <div className="flex space-x-2">
                          <input
                            type="text"
                            placeholder="Remarks"
                            value={material.remarks}
                            onChange={(e) => updateRawMaterial(index, 'remarks', e.target.value)}
                            className={`flex-1 px-2 sm:px-3 py-1.5 sm:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] ${isInsufficient ? 'border-red-400' : 'border-gray-300'}`}
                          />
                          {newRecord.raw_materials.length > 1 && (
                            <button
                              onClick={() => removeRawMaterial(index)}
                              className="p-1.5 sm:p-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                            >
                              <X className="h-3 w-3 sm:h-4 sm:w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Waste Information Section */}
              <div>
                <h4 className="text-xs sm:text-sm font-medium text-gray-700 mb-4">Waste Information</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs sm:text-sm font-medium text-gray-700">Total Waste (kg)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Total Waste"
                      value={newRecord.total_waste}
                      onChange={(e) => setNewRecord({ ...newRecord, total_waste: e.target.value })}
                      className="w-full px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] text-xs sm:text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs sm:text-sm font-medium text-gray-700">Waste Reason</label>
                    <input
                      type="text"
                      placeholder="Reason for waste"
                      value={newRecord.waste_reason}
                      onChange={(e) => setNewRecord({ ...newRecord, waste_reason: e.target.value })}
                      className="w-full px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] text-xs sm:text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Manufactured Pieces Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700">Manufactured Pieces</label>
                  <button
                    onClick={addManufacturedPiece}
                    className="flex items-center space-x-1 bg-green-600 text-white px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm hover:bg-green-700"
                  >
                    <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span>Add</span>
                  </button>
                </div>
                <div className="space-y-3">
                  {newRecord.manufactured_pieces.map((piece, index) => (
                    <div key={index} className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 border border-gray-200 rounded-lg bg-white">
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Length/Size"
                        value={piece.length_size}
                        onChange={(e) => updateManufacturedPiece(index, 'length_size', e.target.value)}
                        className="px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] text-xs sm:text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Quantity"
                        value={piece.quantity}
                        onChange={(e) => updateManufacturedPiece(index, 'quantity', e.target.value)}
                        className="px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] text-xs sm:text-sm"
                      />
                      <div className="flex space-x-2">
                        <select
                          value={piece.unit}
                          onChange={(e) => updateManufacturedPiece(index, 'unit', e.target.value)}
                          className="flex-1 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] text-xs sm:text-sm"
                        >
                          <option value="meters">meters</option>
                          <option value="pieces">pieces</option>
                          <option value="feet">feet</option>
                        </select>
                        {newRecord.manufactured_pieces.length > 1 && (
                          <button
                            onClick={() => removeManufacturedPiece(index)}
                            className="p-1.5 sm:p-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                          >
                            <X className="h-3 w-3 sm:h-4 sm:w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Date */}
              <div className="space-y-1">
                <label className="block text-xs sm:text-sm font-medium text-gray-700">Date *</label>
                <input
                  type="date"
                  value={newRecord.date}
                  onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
                  className="w-full px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] text-xs sm:text-sm"
                  required
                />
              </div>

              {/* Form Buttons */}
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={handleAddRecord}
                  disabled={loading || insufficientStock.length > 0}
                  className={`flex items-center justify-center px-4 sm:px-6 py-2 rounded-lg font-medium text-white text-xs sm:text-sm ${insufficientStock.length > 0
                      ? 'bg-red-400 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700'
                    } disabled:opacity-50`}
                >
                  {insufficientStock.length > 0 ? '❌ Cannot Add - Insufficient Stock' : (loading ? 'Saving...' : '✅ Add Record')}
                </button>
                <button
                  onClick={resetForm}
                  className="flex items-center justify-center px-4 sm:px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 font-medium text-xs sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Data Table */}
        <div className="overflow-x-auto border border-gray-300 rounded-lg">
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr className="bg-[#8B7CF8]">
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 rounded-tl-lg whitespace-nowrap">ID</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Brand Name</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Product Name</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Total Used Raw Material</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Used Raw Material Name</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Used Raw Material Qty</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Remarks</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Total Manufacturing Waste</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Manufactured Pieces</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">Date</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-white rounded-tr-lg whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data && data.length > 0 ? data.map((record, index) => (
                <tr
                  key={record.id}
                  className={`hover:bg-gray-50 border-b border-gray-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                >
                  {editingRecord && editingRecord.id === record.id ? (
                    <>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-600 border-r border-gray-200">#{record.id.substring(0, 8)}</td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 border-r border-gray-200">
                        <input
                          type="text"
                          value={editingRecord.brand_name}
                          onChange={(e) => setEditingRecord({ ...editingRecord, brand_name: e.target.value })}
                          className="w-full min-w-[80px] px-1 sm:px-2 py-1 border border-gray-300 rounded text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#8B7CF8]"
                        />
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 border-r border-gray-200">
                        <input
                          type="text"
                          value={editingRecord.product_name}
                          onChange={(e) => setEditingRecord({ ...editingRecord, product_name: e.target.value })}
                          className="w-full min-w-[80px] px-1 sm:px-2 py-1 border border-gray-300 rounded text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#8B7CF8]"
                        />
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 border-r border-gray-200">
                        <input
                          type="number"
                          step="0.01"
                          value={editingRecord.total_raw_material}
                          onChange={(e) => setEditingRecord({ ...editingRecord, total_raw_material: e.target.value })}
                          className="w-full min-w-[70px] px-1 sm:px-2 py-1 border border-gray-300 rounded text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#8B7CF8]"
                        />
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 border-r border-gray-200 text-xs sm:text-sm text-gray-400">Edit mode</td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 border-r border-gray-200 text-xs sm:text-sm text-gray-400">Edit mode</td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 border-r border-gray-200 text-xs sm:text-sm text-gray-400">Edit mode</td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 border-r border-gray-200">
                        <input
                          type="number"
                          step="0.01"
                          value={editingRecord.total_waste}
                          onChange={(e) => setEditingRecord({ ...editingRecord, total_waste: e.target.value })}
                          className="w-full min-w-[70px] px-1 sm:px-2 py-1 border border-gray-300 rounded text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#8B7CF8]"
                        />
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 border-r border-gray-200 text-xs sm:text-sm text-gray-400">Edit mode</td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 border-r border-gray-200">
                        <input
                          type="date"
                          value={editingRecord.date}
                          onChange={(e) => setEditingRecord({ ...editingRecord, date: e.target.value })}
                          className="w-full min-w-[100px] px-1 sm:px-2 py-1 border border-gray-300 rounded text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#8B7CF8]"
                        />
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3">
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleEditRecord(editingRecord)}
                            disabled={loading}
                            className="flex items-center justify-center bg-green-600 text-white rounded text-xs hover:bg-green-700 disabled:opacity-50 w-[60px] h-8"
                          >
                            <Save className="h-3 w-3" />
                            <span className="hidden sm:inline ml-1">{loading ? "Saving..." : "Save"}</span>
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="flex items-center justify-center bg-gray-500 text-white rounded text-xs hover:bg-gray-600 w-[60px] h-8"
                          >
                            <X className="h-3 w-3" />
                            <span className="hidden sm:inline ml-1">Cancel</span>
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-600 border-r border-gray-200">#{record.id.toString().substring(0, 8)}</td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-black font-medium border-r border-gray-200">{record.brand_name}</td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-black font-medium border-r border-gray-200">{record.product_name}</td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm border-r border-gray-200">
                        <span className="text-black font-medium">{record.total_raw_material} kg</span>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-600 border-r border-gray-200">
                        <div className="space-y-1">
                          {record.manufacturing_raw_materials && record.manufacturing_raw_materials.length > 0 ? (
                            record.manufacturing_raw_materials.map((material, idx) => (
                              <div key={idx} className="text-xs sm:text-sm">
                                <span className="text-black font-medium">{material.material_name || 'N/A'}</span>
                              </div>
                            ))
                          ) : (
                            <span className="text-xs sm:text-sm text-gray-400">No materials</span>
                          )}
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-600 border-r border-gray-200">
                        <div className="space-y-1">
                          {record.manufacturing_raw_materials && record.manufacturing_raw_materials.length > 0 ? (
                            record.manufacturing_raw_materials.map((material, idx) => (
                              <div key={idx} className="text-xs sm:text-sm">
                                <span className="text-black font-medium">{material.quantity || '-'} {material.unit}</span>
                              </div>
                            ))
                          ) : (
                            <span className="text-xs sm:text-sm text-gray-400">-</span>
                          )}
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-600 border-r border-gray-200">
                        <div className="space-y-1">
                          {record.manufacturing_raw_materials && record.manufacturing_raw_materials.length > 0 ? (
                            record.manufacturing_raw_materials.map((material, idx) => (
                              material.remarks && (
                                <div key={idx} className="text-xs sm:text-sm text-gray-600">
                                  {material.remarks}
                                </div>
                              )
                            ))
                          ) : null}
                          {(!record.manufacturing_raw_materials || record.manufacturing_raw_materials.every(m => !m.remarks)) && (
                            <span className="text-xs sm:text-sm text-gray-400">No remarks</span>
                          )}
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm border-r border-gray-200">
                        <div className="bg-red-100 text-red-800 px-1 sm:px-2 py-1 rounded text-xs sm:text-sm font-medium inline-block">
                          {record.total_waste || 0} kg
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-600 border-r border-gray-200">
                        <div className="space-y-1">
                          {record.manufactured_pieces && record.manufactured_pieces.length > 0 ? (
                            record.manufactured_pieces.map((piece, idx) => (
                              <div key={idx} className="text-xs sm:text-sm">
                                <span className="text-green-600 font-medium">
                                  {piece.length_size}m × {piece.quantity} pices
                                </span>
                                <br />
                                <span className="text-gray-500">
                                  Total: {(parseFloat(piece.length_size || 0) * parseInt(piece.quantity || 0)).toFixed(1)}m
                                </span>
                              </div>
                            ))
                          ) : (
                            <span className="text-xs sm:text-sm text-gray-400">No pieces</span>
                          )}
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 border-r border-gray-200">{formatDate(record.date)}</td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3">
                        <div className="flex space-x-1">
                          <button
                            onClick={() => startEdit(record)}
                            className="flex items-center justify-center bg-[#8B7CF8] text-white rounded text-xs hover:opacity-90 w-[60px] h-8"
                            title="Edit Record"
                          >
                            <Edit2 className="h-3 w-3" />
                            <span className="hidden sm:inline ml-1">Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteRecord(record.id)}
                            disabled={loading}
                            className="flex items-center justify-center bg-red-600 text-white rounded text-xs hover:bg-red-700 disabled:opacity-50 w-[60px] h-8"
                            title="Delete Record"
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
                  <td colSpan="11" className="px-2 sm:px-4 py-6 sm:py-8 text-center text-gray-500 text-xs sm:text-sm">
                    {loading ? 'Loading manufacturing records...' : 'No manufacturing records found. Add your first record to get started.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
