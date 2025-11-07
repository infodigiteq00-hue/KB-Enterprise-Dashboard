// import { createClient } from '@supabase/supabase-js'

// const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
// const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// // Database operations with CORRECT field names matching database exactly
// export const dbOperations = {

//   // Get all users from database (using correct table name)
//   async getUsers() {
//     try {
//       const { data, error } = await supabase
//         .from('user_profiles')
//         .select('*')

//       return { data, error }
//     } catch (error) {
//       console.error('Error fetching users:', error)
//       return { data: null, error: error.message }
//     }
//   },

//   // Get user by ID
//   async getUserById(userId) {
//     try {
//       const { data, error } = await supabase
//         .from('user_profiles')
//         .select('*')
//         .eq('id', userId)
//         .single()

//       return { data, error }
//     } catch (error) {
//       console.error('Error fetching user:', error)
//       return { data: null, error: error.message }
//     }
//   },

//   // Update user profile
//   async updateUserProfile(userId, profileData) {
//     try {
//       const { data, error } = await supabase
//         .from('user_profiles')
//         .update({
//           first_name: profileData.firstName,
//           last_name: profileData.lastName,
//           email: profileData.email,
//           phone: profileData.phone,
//           position: profileData.position,
//           department: profileData.department,
//           updated_at: new Date().toISOString()
//         })
//         .eq('id', userId)
//         .select()
//         .single()

//       return { data, error }
//     } catch (error) {
//       console.error('Error updating user profile:', error)
//       return { data: null, error: error.message }
//     }
//   },

//   // Raw Materials CRUD
//   async getRawMaterials() {
//     const { data, error } = await supabase
//       .from('rawMaterials')
//       .select('*')
//       .order('created_at', { ascending: false })
//     return { data, error }
//   },

//   async addRawMaterial(material) {
//     const { data, error } = await supabase
//       .from('rawMaterials')
//       .insert([material])
//       .select()
//     return { data, error }
//   },

//   async updateRawMaterial(id, updates) {
//     const { data, error } = await supabase
//       .from('rawMaterials')
//       .update({ ...updates, updated_at: new Date().toISOString() })
//       .eq('id', id)
//       .select()
//     return { data, error }
//   },

//   async deleteRawMaterial(id) {
//     const { data, error } = await supabase
//       .from('rawMaterials')
//       .delete()
//       .eq('id', id)
//     return { data, error }
//   },

//   // Inventory/Products CRUD
//   async getProducts() {
//     const { data, error } = await supabase
//       .from('inventory')
//       .select('*')
//       .order('created_at', { ascending: false })
//     return { data, error }
//   },

//   async addProduct(product) {
//     const { data, error } = await supabase
//       .from('inventory')
//       .insert([product])
//       .select()
//     return { data, error }
//   },

//   async updateProduct(id, updates) {
//     const { data, error } = await supabase
//       .from('inventory')
//       .update({ ...updates, last_updated: new Date().toISOString() })
//       .eq('id', id)
//       .select()
//     return { data, error }
//   },

//   async deleteProduct(id) {
//     const { data, error } = await supabase
//       .from('inventory')
//       .delete()
//       .eq('id', id)
//     return { data, error }
//   },

//   // Manufacturing Records CRUD
//   async getManufacturingRecords() {
//     const { data, error } = await supabase
//       .from('manufacturing')
//       .select('*')
//       .order('date', { ascending: false })
//     return { data, error }
//   },

//   async addManufacturingRecord(record) {
//     const { data, error } = await supabase
//       .from('manufacturing')
//       .insert([record])
//       .select()
//     return { data, error }
//   },

//   async updateManufacturingRecord(id, updates) {
//     const { data, error } = await supabase
//       .from('manufacturing')
//       .update(updates)
//       .eq('id', id)
//       .select()
//     return { data, error }
//   },

//   async deleteManufacturingRecord(id) {
//     const { data, error } = await supabase
//       .from('manufacturing')
//       .delete()
//       .eq('id', id)
//     return { data, error }
//   },

//   // Sales Records CRUD - ✅ FIXED: All functions use 'id' not 'sale_id'
//   async getSalesRecords() {
//     const { data, error } = await supabase
//       .from('sales')
//       .select('*')
//       .order('date', { ascending: false })
//     return { data, error }
//   },

//   async addSalesRecord(record) {
//     const { data, error } = await supabase
//       .from('sales')
//       .insert([record])
//       .select()
//     return { data, error }
//   },

//   async updateSalesRecord(id, updates) {
//     const { data, error } = await supabase
//       .from('sales')
//       .update({
//         customer: updates.customer,
//         customer_details: updates.customer_details,
//         product_brand: updates.product_brand,
//         product_name: updates.product_name,
//         requested: updates.requested,
//         sold: updates.sold,
//         price_meter: updates.price_meter,
//         subtotal: updates.subtotal,
//         total_amount: updates.total_amount,
//         date: updates.date,
//         remarks: updates.remarks
//       })
//       .eq('id', id)
//       .select()
//     return { data, error }
//   },

//   async deleteSalesRecord(id) {
//     const { data, error } = await supabase
//       .from('sales')
//       .delete()
//       .eq('id', id)
//     return { data, error }
//   },

//   // Sales Transactions CRUD
//   async getSalesTransactions() {
//     const { data, error } = await supabase
//       .from('sales')
//       .select('*')
//       .order('date', { ascending: false })
//     return { data, error }
//   },

//   async addSalesTransaction(transaction) {
//     const { data, error } = await supabase
//       .from('sales')
//       .insert([transaction])
//       .select()
//     return { data, error }
//   },

//   async updateSalesTransaction(id, updates) {
//     const { data, error } = await supabase
//       .from('sales')
//       .update(updates)
//       .eq('id', id)
//       .select()
//     return { data, error }
//   },

//   async deleteSalesTransaction(id) {
//     const { data, error } = await supabase
//       .from('sales')
//       .delete()
//       .eq('id', id)
//     return { data, error }
//   },

//   // Waste Records CRUD
//   async getWasteRecords() {
//     const { data, error } = await supabase
//       .from('waste')
//       .select('*')
//       .order('date', { ascending: false })
//     return { data, error }
//   },

//   async addWasteRecord(record) {
//     const { data, error } = await supabase
//       .from('waste')
//       .insert([record])
//       .select()
//     return { data, error }
//   },

//   async updateWasteRecord(id, updates) {
//     const { data, error } = await supabase
//       .from('waste')
//       .update({
//         ...updates,
//         updated_at: new Date().toISOString()
//       })
//       .eq('id', id)
//       .select()
//     return { data, error }
//   },

//   // Delete waste record (mark as used)
//   async deleteWasteRecord(id) {
//     const { data, error } = await supabase
//       .from('waste')
//       .delete()
//       .eq('id', id)
//     return { data, error }
//   },

//   // Inventory Settings CRUD
//   async getInventorySettings() {
//     const { data, error } = await supabase
//       .from('inventory_settings')
//       .select('*')
//       .order('created_at', { ascending: false })
//     return { data, error }
//   },

//   async updateInventorySettings(id, updates) {
//     const { data, error } = await supabase
//       .from('inventory_settings')
//       .update({ ...updates, updated_at: new Date().toISOString() })
//       .eq('id', id)
//       .select()
//     return { data, error }
//   },

//   // Dashboard Analytics
//   async getDashboardStats() {
//     try {
//       // Get total pipes in stock from 'inventory' table
//       const { data: inventory } = await supabase
//         .from('inventory')
//         .select('available_length')

//       const totalPipes = inventory?.reduce((sum, item) => sum + parseFloat(item.available_length || 0), 0) || 0

//       // Get monthly revenue
//       const currentMonth = new Date().getMonth() + 1
//       const currentYear = new Date().getFullYear()

//       const { data: sales } = await supabase
//         .from('sales')
//         .select('total_amount')
//         .gte('date', `${currentYear}-${currentMonth.toString().padStart(2, '0')}-01`)

//       const monthlyRevenue = sales?.reduce((sum, sale) => sum + parseFloat(sale.total_amount || 0), 0) || 0

//       // Get orders this month
//       const ordersThisMonth = sales?.length || 0

//       // Get low stock items from 'inventory' table
//       const { data: lowStockProducts } = await supabase
//         .from('inventory')
//         .select('*')
//         .in('status', ['Low Stock', 'Out of Stock'])

//       const lowStockItems = lowStockProducts?.length || 0

//       return {
//         totalPipes: Math.round(totalPipes),
//         monthlyRevenue,
//         ordersThisMonth,
//         lowStockItems
//       }
//     } catch (error) {
//       console.error('Error fetching dashboard stats:', error)
//       return {
//         totalPipes: 0,
//         monthlyRevenue: 0,
//         ordersThisMonth: 0,
//         lowStockItems: 0
//       }
//     }
//   },

//   // ✅ FIXED: createSaleFromInventory - using 'id' instead of 'sale_id'
//   async createSaleFromInventory(inventoryId, saleData) {
//     try {
//       console.log('Creating sale from inventory:', { inventoryId, saleData })

//       // Get inventory item details
//       const { data: inventoryItem, error: inventoryError } = await supabase
//         .from('inventory')
//         .select('*')
//         .eq('id', inventoryId)
//         .single()

//       if (inventoryError) {
//         console.error('Inventory error:', inventoryError)
//         throw inventoryError
//       }

//       console.log('Found inventory item:', inventoryItem)

//       // Check if enough stock available
//       if (inventoryItem.available_length < saleData.sold) {
//         throw new Error(`Insufficient stock. Available: ${inventoryItem.available_length}m, Requested: ${saleData.sold}m`)
//       }

//       // ✅ FIXED: Create sales record with 'id' not 'sale_id'
//       const salesRecordData = {
//         id: saleData.id || `SALE-${Date.now()}`,          // ✅ FIXED: using 'id'
//         customer: saleData.customer,
//         customer_details: saleData.customer_details || '',
//         product_brand: saleData.product_brand || inventoryItem.brand_name,
//         product_name: saleData.product_name || inventoryItem.product_name,
//         requested: parseFloat(saleData.requested),
//         sold: parseFloat(saleData.sold),
//         price_meter: parseFloat(saleData.price_meter || inventoryItem.price_per_meter),
//         subtotal: parseFloat(saleData.subtotal),
//         total_amount: parseFloat(saleData.total_amount),
//         date: saleData.date || new Date().toISOString().split('T')[0],
//         remarks: saleData.remarks || ''
//       }

//       console.log('Creating sales record with data:', salesRecordData)

//       const { data: salesRecord, error: salesError } = await supabase
//         .from('sales')
//         .insert([salesRecordData])
//         .select()

//       if (salesError) {
//         console.error('Sales record error:', salesError)
//         throw salesError
//       }

//       console.log('Sales record created:', salesRecord)

//       // Update inventory
//       const newAvailableLength = parseFloat(inventoryItem.available_length) - parseFloat(saleData.sold)
//       // const newStatus = newAvailableLength <= 10 ? 'Low Stock' :
//       //   newAvailableLength === 0 ? 'Out of Stock' : 'Available'

//       console.log('Updating inventory:', { newAvailableLength, newStatus })

//       const { data: updatedInventory, error: updateError } = await supabase
//         .from('inventory')
//         .update({
//           available_length: newAvailableLength,
//           // status: newStatus,
//           last_updated: new Date().toISOString()
//         })
//         .eq('id', inventoryId)
//         .select()

//       if (updateError) {
//         console.error('Update inventory error:', updateError)
//         throw updateError
//       }

//       console.log('Inventory updated:', updatedInventory)

//       return {
//         success: true,
//         data: {
//           salesRecord: salesRecord[0],
//           saleId: salesRecordData.id,             // ✅ FIXED: using 'id'
//           updatedInventory: updatedInventory[0]
//         }
//       }
//     } catch (error) {
//       console.error('Error creating sale:', error)
//       return { success: false, error: error.message }
//     }

//   },
//   // Add these 3 functions to your existing dbOperations object in supabase.js

//   // Raw Material quantity decrease function
//   async updateRawMaterialQuantity(materialName, quantityChange) {
//     try {
//       // First get current quantity
//       const { data: material, error: fetchError } = await supabase
//         .from('rawMaterials')
//         .select('*')
//         .eq('material_name', materialName)
//         .single()

//       if (fetchError) throw fetchError

//       const newQuantity = parseFloat(material.current_quantity) + quantityChange

//       const { data, error } = await supabase
//         .from('rawMaterials')
//         .update({
//           current_quantity: newQuantity,
//           updated_at: new Date().toISOString()
//         })
//         .eq('material_name', materialName)
//         .select()

//       return { data, error }
//     } catch (error) {
//       console.error('Error updating raw material quantity:', error)
//       return { data: null, error: error.message }
//     }
//   },

//   // Add manufactured product to inventory
//   // ✅ UPDATED: Add manufactured product to inventory - Individual Pieces Version
//   async addManufacturedProduct(productData) {
//     try {
//       console.log('Adding manufactured products as individual pieces:', productData);

//       // Check if productData has manufactured_pieces array
//       if (productData.manufactured_pieces && Array.isArray(productData.manufactured_pieces)) {

//         const inventoryItems = [];

//         // Create separate inventory entry for each manufactured piece
//         for (let pieceTypeIndex = 0; pieceTypeIndex < productData.manufactured_pieces.length; pieceTypeIndex++) {
//           const piece = productData.manufactured_pieces[pieceTypeIndex];

//           // For each piece type, create entries based on quantity
//           const quantity = parseInt(piece.quantity) || 1;
//           const lengthSize = parseFloat(piece.length_size) || 0;

//           for (let pieceNumber = 1; pieceNumber <= quantity; pieceNumber++) {
//             const inventoryItem = {
//               brand_name: productData.brand_name,
//               product_name: productData.product_name,
//               available_length: lengthSize, // Individual piece length
//               price_per_meter: parseFloat(productData.price_per_meter) || 0,
//               // status: 'Available',
//               last_updated: new Date().toISOString()
//             };

//             inventoryItems.push(inventoryItem);
//           }
//         }

//         console.log(`Creating ${inventoryItems.length} inventory entries for individual pieces`);

//         // Insert all inventory items at once
//         const { data, error } = await supabase
//           .from('inventory')
//           .insert(inventoryItems)
//           .select();

//         if (error) {
//           console.error('Error inserting inventory items:', error);
//           throw error;
//         }

//         console.log(`✅ Successfully added ${data.length} individual pieces to inventory`);
//         return { data, error: null };

//       } else {
//         // Fallback for single product (original logic) - Keep for compatibility
//         const inventoryItem = {
//           brand_name: productData.brand_name,
//           product_name: productData.product_name,
//           available_length: parseFloat(productData.available_length || 0),
//           price_per_meter: parseFloat(productData.price_per_meter) || 0,
//           status: 'Available',
//           last_updated: new Date().toISOString()
//         };

//         const { data, error } = await supabase
//           .from('inventory')
//           .insert([inventoryItem])
//           .select();

//         return { data, error };
//       }

//     } catch (error) {
//       console.error('Error adding manufactured product:', error);
//       return { data: null, error: error.message };
//     }
//   },

//   // Save manufacturing record to database - FIXED VERSION
//   async saveManufacturingRecord(recordData) {
//     try {
//       const manufacturingRecord = {
//         id: recordData.id || `MFG-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`, // Generate unique ID
//         brand_name: recordData.brand_name,
//         product_name: recordData.product_name,
//         total_used_raw_material: parseFloat(recordData.total_raw_material) || 0,
//         used_raw_material_name: recordData.raw_materials?.[0]?.material_name || '',
//         used_raw_material_qty: recordData.raw_materials?.[0]?.quantity || '',
//         used_raw_material_unit: recordData.raw_materials?.[0]?.unit || '',
//         remarks: recordData.raw_materials?.[0]?.remarks || '',
//         total_manufacturing_waste: parseFloat(recordData.total_waste) || 0,
//         total_manufacturing_pieces: parseInt(recordData.total_manufactured) || 0,
//         length_size: recordData.manufactured_pieces?.[0]?.length_size || '',
//         quantity: recordData.manufactured_pieces?.[0]?.quantity || '',
//         unit: recordData.manufactured_pieces?.[0]?.unit || 'meters',
//         date: recordData.date
//         // REMOVED: raw_materials and manufactured_pieces arrays - these columns don't exist
//       }

//       const { data, error } = await supabase
//         .from('manufacturing')
//         .insert([manufacturingRecord])
//         .select()

//       return { data, error }
//     } catch (error) {
//       console.error('Error saving manufacturing record:', error)
//       return { data: null, error: error.message }
//     }
//   },

//   // Add this new function to your existing dbOperations object in supabase.js

//   // ✅ NEW: Function to add individual pieces from manufacturing to inventory
//   async addManufacturedProductsAsIndividualPieces(manufacturingData) {
//     try {
//       console.log('Adding manufactured products as individual pieces:', manufacturingData);

//       const inventoryItems = [];

//       // Process each manufactured piece type
//       if (manufacturingData.manufactured_pieces && manufacturingData.manufactured_pieces.length > 0) {
//         for (const pieceType of manufacturingData.manufactured_pieces) {
//           const quantity = parseInt(pieceType.quantity) || 0;
//           const lengthSize = parseFloat(pieceType.length_size) || 0;

//           // Create individual entries for each piece
//           for (let i = 1; i <= quantity; i++) {
//             const inventoryItem = {
//               brand_name: manufacturingData.brand_name,
//               product_name: `${manufacturingData.product_name} - ${lengthSize}m (Piece ${i})`,
//               available_length: lengthSize,
//               price_per_meter: parseFloat(manufacturingData.price_per_meter) || 0,
//               status: 'Available',
//               last_updated: new Date().toISOString(),
//               manufacturing_batch: manufacturingData.id || `MFG-${Date.now()}`,
//               piece_length: lengthSize,
//               piece_number: i
//             };

//             inventoryItems.push(inventoryItem);
//           }
//         }
//       }

//       console.log('Inventory items to insert:', inventoryItems);

//       // Insert all individual pieces into inventory
//       const { data, error } = await supabase
//         .from('inventory')
//         .insert(inventoryItems)
//         .select();

//       if (error) {
//         console.error('Error inserting individual pieces:', error);
//         throw error;
//       }

//       console.log('Successfully inserted individual pieces:', data);
//       return { data, error: null };

//     } catch (error) {
//       console.error('Error in addManufacturedProductsAsIndividualPieces:', error);
//       return { data: null, error: error.message };
//     }
//   },

//   // ✅ UPDATED: Modified saveManufacturingRecord to also add individual pieces to inventory
//   async saveManufacturingRecordWithInventory(recordData) {
//     try {
//       console.log('Saving manufacturing record with inventory:', recordData);

//       // First save the manufacturing record
//       const manufacturingResult = await this.saveManufacturingRecord(recordData);

//       if (manufacturingResult.error) {
//         throw new Error(`Failed to save manufacturing record: ${manufacturingResult.error}`);
//       }

//       // Then add individual pieces to inventory
//       const inventoryResult = await this.addManufacturedProductsAsIndividualPieces(recordData);

//       if (inventoryResult.error) {
//         throw new Error(`Failed to add pieces to inventory: ${inventoryResult.error}`);
//       }

//       console.log('Successfully saved manufacturing record and added inventory pieces');

//       return {
//         data: {
//           manufacturing: manufacturingResult.data,
//           inventory: inventoryResult.data
//         },
//         error: null
//       };

//     } catch (error) {
//       console.error('Error in saveManufacturingRecordWithInventory:', error);
//       return { data: null, error: error.message };
//     }
//   }

// }

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database operations with AUTOMATIC STATUS CALCULATION
export const dbOperations = {

  // Get all users from database (using correct table name)
  async getUsers() {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')

      return { data, error }
    } catch (error) {
      console.error('Error fetching users:', error)
      return { data: null, error: error.message }
    }
  },

  // Get user by ID
  async getUserById(userId) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single()

      return { data, error }
    } catch (error) {
      console.error('Error fetching user:', error)
      return { data: null, error: error.message }
    }
  },

  // Update user profile
  async updateUserProfile(userId, profileData) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({
          first_name: profileData.firstName,
          last_name: profileData.lastName,
          email: profileData.email,
          phone: profileData.phone,
          position: profileData.position,
          department: profileData.department,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single()

      return { data, error }
    } catch (error) {
      console.error('Error updating user profile:', error)
      return { data: null, error: error.message }
    }
  },

  // Raw Materials CRUD
  async getRawMaterials() {
    const { data, error } = await supabase
      .from('rawMaterials')
      .select('*')
      .order('created_at', { ascending: false })
    return { data, error }
  },

  async addRawMaterial(material) {
    const { data, error } = await supabase
      .from('rawMaterials')
      .insert([material])
      .select()
    return { data, error }
  },

  async updateRawMaterial(id, updates) {
    const { data, error } = await supabase
      .from('rawMaterials')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
    return { data, error }
  },

  async deleteRawMaterial(id) {
    const { data, error } = await supabase
      .from('rawMaterials')
      .delete()
      .eq('id', id)
    return { data, error }
  },

  // ✅ UPDATED: Inventory/Products CRUD with AUTOMATIC STATUS
  async getProducts() {
    // Option 1: Use view for real-time calculated status (recommended)
    const { data, error } = await supabase
      .from('inventory_with_status')
      .select('*, calculated_status')
      .order('created_at', { ascending: false })
    
    // Option 2: Use regular table (triggers handle status)
    // const { data, error } = await supabase
    //   .from('inventory')
    //   .select('*')
    //   .order('created_at', { ascending: false })
    
    return { data, error }
  },

  async addProduct(product) {
    // ✅ Remove status from product data - trigger will set it automatically
    const { status, ...productData } = product;
    
    const { data, error } = await supabase
      .from('inventory')
      .insert([{
        ...productData,
        created_at: new Date().toISOString()
        // status will be set by database trigger
      }])
      .select()
    return { data, error }
  },

  async updateProduct(id, updates) {
    // ✅ Remove status from updates - trigger will calculate it automatically
    const { status, ...updateData } = updates;
    
    const { data, error } = await supabase
      .from('inventory')
      .update({
        ...updateData,
        // Don't set last_updated manually - trigger handles it
      })
      .eq('id', id)
      .select()
    return { data, error }
  },

  async deleteProduct(id) {
    const { data, error } = await supabase
      .from('inventory')
      .delete()
      .eq('id', id)
    return { data, error }
  },

  // Manufacturing Records CRUD
  async getManufacturingRecords() {
    const { data, error } = await supabase
      .from('manufacturing')
      .select('*')
      .order('date', { ascending: false })
    return { data, error }
  },

  async addManufacturingRecord(record) {
    const { data, error } = await supabase
      .from('manufacturing')
      .insert([record])
      .select()
    return { data, error }
  },

  async updateManufacturingRecord(id, updates) {
    const { data, error } = await supabase
      .from('manufacturing')
      .update(updates)
      .eq('id', id)
      .select()
    return { data, error }
  },

  async deleteManufacturingRecord(id) {
    const { data, error } = await supabase
      .from('manufacturing')
      .delete()
      .eq('id', id)
    return { data, error }
  },

  // Sales Records CRUD
  async getSalesRecords() {
    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .order('date', { ascending: false })
    return { data, error }
  },

  async addSalesRecord(record) {
    const { data, error } = await supabase
      .from('sales')
      .insert([record])
      .select()
    return { data, error }
  },

  async updateSalesRecord(id, updates) {
    const { data, error } = await supabase
      .from('sales')
      .update({
        customer: updates.customer,
        customer_details: updates.customer_details,
        product_brand: updates.product_brand,
        product_name: updates.product_name,
        requested: updates.requested,
        sold: updates.sold,
        price_meter: updates.price_meter,
        subtotal: updates.subtotal,
        total_amount: updates.total_amount,
        date: updates.date,
        remarks: updates.remarks
      })
      .eq('id', id)
      .select()
    return { data, error }
  },

  async deleteSalesRecord(id) {
    const { data, error } = await supabase
      .from('sales')
      .delete()
      .eq('id', id)
    return { data, error }
  },

  // Sales Transactions CRUD
  async getSalesTransactions() {
    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .order('date', { ascending: false })
    return { data, error }
  },

  async addSalesTransaction(transaction) {
    const { data, error } = await supabase
      .from('sales')
      .insert([transaction])
      .select()
    return { data, error }
  },

  async updateSalesTransaction(id, updates) {
    const { data, error } = await supabase
      .from('sales')
      .update(updates)
      .eq('id', id)
      .select()
    return { data, error }
  },

  async deleteSalesTransaction(id) {
    const { data, error } = await supabase
      .from('sales')
      .delete()
      .eq('id', id)
    return { data, error }
  },

  // Waste Records CRUD
  async getWasteRecords() {
    const { data, error } = await supabase
      .from('waste')
      .select('*')
      .order('date', { ascending: false })
    return { data, error }
  },

  async addWasteRecord(record) {
    const { data, error } = await supabase
      .from('waste')
      .insert([record])
      .select()
    return { data, error }
  },

  async updateWasteRecord(id, updates) {
    const { data, error } = await supabase
      .from('waste')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
    return { data, error }
  },

  async deleteWasteRecord(id) {
    const { data, error } = await supabase
      .from('waste')
      .delete()
      .eq('id', id)
    return { data, error }
  },

  // ✅ UPDATED: Inventory Settings CRUD
  async getInventorySettings() {
    const { data, error } = await supabase
      .from('inventory_settings')
      .select('*')
      .order('created_at', { ascending: false })
    return { data, error }
  },

  async addInventorySettings(settings) {
    const { data, error } = await supabase
      .from('inventory_settings')
      .insert([{
        ...settings,
        created_at: new Date().toISOString()
      }])
      .select()
    return { data, error }
  },

  async updateInventorySettings(id, updates) {
    const { data, error } = await supabase
      .from('inventory_settings')
      .update({ 
        ...updates, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', id)
      .select()
    
    // After updating settings, all related inventory items will auto-update via trigger
    return { data, error }
  },

  async deleteInventorySettings(id) {
    const { data, error } = await supabase
      .from('inventory_settings')
      .delete()
      .eq('id', id)
    return { data, error }
  },

  // ✅ UPDATED: Dashboard Analytics with proper status detection
  async getDashboardStats() {
    try {
      // Get total pipes using view with calculated status
      const { data: inventory } = await supabase
        .from('inventory_with_status')
        .select('available_length, calculated_status')

      const totalPipes = inventory?.reduce((sum, item) => sum + parseFloat(item.available_length || 0), 0) || 0

      // Get monthly revenue
      const currentMonth = new Date().getMonth() + 1
      const currentYear = new Date().getFullYear()

      const { data: sales } = await supabase
        .from('sales')
        .select('total_amount')
        .gte('date', `${currentYear}-${currentMonth.toString().padStart(2, '0')}-01`)

      const monthlyRevenue = sales?.reduce((sum, sale) => sum + parseFloat(sale.total_amount || 0), 0) || 0
      const ordersThisMonth = sales?.length || 0

      // Get low stock items using calculated status
      const lowStockItems = inventory?.filter(item => 
        item.calculated_status === 'Low Stock' || item.calculated_status === 'Out of Stock'
      ).length || 0

      return {
        totalPipes: Math.round(totalPipes),
        monthlyRevenue,
        ordersThisMonth,
        lowStockItems
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      return {
        totalPipes: 0,
        monthlyRevenue: 0,
        ordersThisMonth: 0,
        lowStockItems: 0
      }
    }
  },

  // ✅ UPDATED: createSaleFromInventory with automatic status
  async createSaleFromInventory(inventoryId, saleData) {
    try {
      console.log('Creating sale from inventory:', { inventoryId, saleData })

      // Get inventory item details
      const { data: inventoryItem, error: inventoryError } = await supabase
        .from('inventory')
        .select('*')
        .eq('id', inventoryId)
        .single()

      if (inventoryError) {
        console.error('Inventory error:', inventoryError)
        throw inventoryError
      }

      console.log('Found inventory item:', inventoryItem)

      // Check if enough stock available
      if (inventoryItem.available_length < saleData.sold) {
        throw new Error(`Insufficient stock. Available: ${inventoryItem.available_length}m, Requested: ${saleData.sold}m`)
      }

      // Create sales record
      const salesRecordData = {
        id: saleData.id || `SALE-${Date.now()}`,
        customer: saleData.customer,
        customer_details: saleData.customer_details || '',
        product_brand: saleData.product_brand || inventoryItem.brand_name,
        product_name: saleData.product_name || inventoryItem.product_name,
        requested: parseFloat(saleData.requested),
        sold: parseFloat(saleData.sold),
        price_meter: parseFloat(saleData.price_meter || inventoryItem.price_per_meter),
        subtotal: parseFloat(saleData.subtotal),
        total_amount: parseFloat(saleData.total_amount),
        date: saleData.date || new Date().toISOString().split('T')[0],
        remarks: saleData.remarks || ''
      }

      console.log('Creating sales record with data:', salesRecordData)

      const { data: salesRecord, error: salesError } = await supabase
        .from('sales')
        .insert([salesRecordData])
        .select()

      if (salesError) {
        console.error('Sales record error:', salesError)
        throw salesError
      }

      console.log('Sales record created:', salesRecord)

      // Update inventory - trigger will calculate status automatically
      const newAvailableLength = parseFloat(inventoryItem.available_length) - parseFloat(saleData.sold)

      console.log('Updating inventory with new length:', newAvailableLength)

      const { data: updatedInventory, error: updateError } = await supabase
        .from('inventory')
        .update({
          available_length: newAvailableLength,
          // Don't set status manually - trigger will handle it automatically
          // Don't set last_updated manually - trigger will handle it
        })
        .eq('id', inventoryId)
        .select()

      if (updateError) {
        console.error('Update inventory error:', updateError)
        throw updateError
      }

      console.log('Inventory updated:', updatedInventory)

      return {
        success: true,
        data: {
          salesRecord: salesRecord[0],
          saleId: salesRecordData.id,
          updatedInventory: updatedInventory[0]
        }
      }
    } catch (error) {
      console.error('Error creating sale:', error)
      return { success: false, error: error.message }
    }
  },

  // Raw Material quantity decrease function
  async updateRawMaterialQuantity(materialName, quantityChange) {
    try {
      // First get current quantity
      const { data: material, error: fetchError } = await supabase
        .from('rawMaterials')
        .select('*')
        .eq('material_name', materialName)
        .single()

      if (fetchError) throw fetchError

      const previousQuantity = parseFloat(material.current_quantity)
      const newQuantity = previousQuantity + quantityChange

      const { data, error } = await supabase
        .from('rawMaterials')
        .update({
          current_quantity: newQuantity,
          updated_at: new Date().toISOString()
        })
        .eq('material_name', materialName)
        .select()

      if (error) throw error

      // Log the change to raw_material_logs table
      // Only log if quantity actually changed
      if (previousQuantity !== newQuantity) {
        try {
          const logType = quantityChange < 0 ? 'used' : 'purchased'
          const quantityChangeValue = newQuantity - previousQuantity
          
          await supabase
            .from('raw_material_logs')
            .insert([{
              material_id: material.id,
              material_name: materialName,
              type: logType,
              previous_quantity: previousQuantity,
              current_quantity: newQuantity,
              quantity_change: quantityChangeValue,
              unit: material.unit || 'kg',
              total: newQuantity,
              created_at: new Date().toISOString()
            }])
        } catch (logError) {
          // Don't fail the main operation if logging fails
          // Only log if it's not a missing table error
          if (!logError.message || (!logError.message.includes('does not exist') && !logError.message.includes('relation'))) {
            console.error('Error logging material change:', logError)
          }
        }
      }

      return { data, error: null }
    } catch (error) {
      console.error('Error updating raw material quantity:', error)
      return { data: null, error: error.message }
    }
  },

  // ✅ UPDATED: Add manufactured product to inventory with automatic status
  async addManufacturedProduct(productData) {
    try {
      console.log('Adding manufactured products as individual pieces:', productData);

      // Check if productData has manufactured_pieces array
      if (productData.manufactured_pieces && Array.isArray(productData.manufactured_pieces)) {

        const inventoryItems = [];

        // Create separate inventory entry for each manufactured piece
        for (let pieceTypeIndex = 0; pieceTypeIndex < productData.manufactured_pieces.length; pieceTypeIndex++) {
          const piece = productData.manufactured_pieces[pieceTypeIndex];

          // For each piece type, create entries based on quantity
          const quantity = parseInt(piece.quantity) || 1;
          const lengthSize = parseFloat(piece.length_size) || 0;

          for (let pieceNumber = 1; pieceNumber <= quantity; pieceNumber++) {
            const inventoryItem = {
              brand_name: productData.brand_name,
              product_name: productData.product_name,
              available_length: lengthSize, // Individual piece length
              price_per_meter: parseFloat(productData.price_per_meter) || 0,
              created_at: new Date().toISOString()
              // Don't set status manually - trigger will handle it
            };

            inventoryItems.push(inventoryItem);
          }
        }

        console.log(`Creating ${inventoryItems.length} inventory entries for individual pieces`);

        // Insert all inventory items at once
        const { data, error } = await supabase
          .from('inventory')
          .insert(inventoryItems)
          .select();

        if (error) {
          console.error('Error inserting inventory items:', error);
          throw error;
        }

        console.log(`✅ Successfully added ${data.length} individual pieces to inventory`);
        return { data, error: null };

      } else {
        // Fallback for single product (original logic) - Keep for compatibility
        const inventoryItem = {
          brand_name: productData.brand_name,
          product_name: productData.product_name,
          available_length: parseFloat(productData.available_length || 0),
          price_per_meter: parseFloat(productData.price_per_meter) || 0,
          created_at: new Date().toISOString()
          // Don't set status manually - trigger will handle it
        };

        const { data, error } = await supabase
          .from('inventory')
          .insert([inventoryItem])
          .select();

        return { data, error };
      }

    } catch (error) {
      console.error('Error adding manufactured product:', error);
      return { data: null, error: error.message };
    }
  },

  // Save manufacturing record to database - FIXED VERSION
  async saveManufacturingRecord(recordData) {
    try {
      const manufacturingRecord = {
        id: recordData.id || `MFG-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`, // Generate unique ID
        brand_name: recordData.brand_name,
        product_name: recordData.product_name,
        total_used_raw_material: parseFloat(recordData.total_raw_material) || 0,
        used_raw_material_name: recordData.raw_materials?.[0]?.material_name || '',
        used_raw_material_qty: recordData.raw_materials?.[0]?.quantity || '',
        used_raw_material_unit: recordData.raw_materials?.[0]?.unit || '',
        remarks: recordData.raw_materials?.[0]?.remarks || '',
        total_manufacturing_waste: parseFloat(recordData.total_waste) || 0,
        total_manufacturing_pieces: parseInt(recordData.total_manufactured) || 0,
        length_size: recordData.manufactured_pieces?.[0]?.length_size || '',
        quantity: recordData.manufactured_pieces?.[0]?.quantity || '',
        unit: recordData.manufactured_pieces?.[0]?.unit || 'meters',
        date: recordData.date
      }

      const { data, error } = await supabase
        .from('manufacturing')
        .insert([manufacturingRecord])
        .select()

      return { data, error }
    } catch (error) {
      console.error('Error saving manufacturing record:', error)
      return { data: null, error: error.message }
    }
  },

  // ✅ UPDATED: Function to add individual pieces from manufacturing to inventory
  async addManufacturedProductsAsIndividualPieces(manufacturingData) {
    try {
      console.log('Adding manufactured products as individual pieces:', manufacturingData);

      const inventoryItems = [];

      // Process each manufactured piece type
      if (manufacturingData.manufactured_pieces && manufacturingData.manufactured_pieces.length > 0) {
        for (const pieceType of manufacturingData.manufactured_pieces) {
          const quantity = parseInt(pieceType.quantity) || 0;
          const lengthSize = parseFloat(pieceType.length_size) || 0;

          // Create individual entries for each piece
          for (let i = 1; i <= quantity; i++) {
            const inventoryItem = {
              brand_name: manufacturingData.brand_name,
              product_name: `${manufacturingData.product_name} - ${lengthSize}m (Piece ${i})`,
              available_length: lengthSize,
              price_per_meter: parseFloat(manufacturingData.price_per_meter) || 0,
              created_at: new Date().toISOString(),
              manufacturing_batch: manufacturingData.id || `MFG-${Date.now()}`,
              piece_length: lengthSize,
              piece_number: i
              // Don't set status manually - trigger will handle it
            };

            inventoryItems.push(inventoryItem);
          }
        }
      }

      console.log('Inventory items to insert:', inventoryItems);

      // Insert all individual pieces into inventory
      const { data, error } = await supabase
        .from('inventory')
        .insert(inventoryItems)
        .select();

      if (error) {
        console.error('Error inserting individual pieces:', error);
        throw error;
      }

      console.log('Successfully inserted individual pieces:', data);
      return { data, error: null };

    } catch (error) {
      console.error('Error in addManufacturedProductsAsIndividualPieces:', error);
      return { data: null, error: error.message };
    }
  },

  // ✅ UPDATED: Modified saveManufacturingRecord to also add individual pieces to inventory
  async saveManufacturingRecordWithInventory(recordData) {
    try {
      console.log('Saving manufacturing record with inventory:', recordData);

      // First save the manufacturing record
      const manufacturingResult = await this.saveManufacturingRecord(recordData);

      if (manufacturingResult.error) {
        throw new Error(`Failed to save manufacturing record: ${manufacturingResult.error}`);
      }

      // Then add individual pieces to inventory
      const inventoryResult = await this.addManufacturedProductsAsIndividualPieces(recordData);

      if (inventoryResult.error) {
        throw new Error(`Failed to add pieces to inventory: ${inventoryResult.error}`);
      }

      console.log('Successfully saved manufacturing record and added inventory pieces');

      return {
        data: {
          manufacturing: manufacturingResult.data,
          inventory: inventoryResult.data
        },
        error: null
      };

    } catch (error) {
      console.error('Error in saveManufacturingRecordWithInventory:', error);
      return { data: null, error: error.message };
    }
  },

  // ✅ NEW: Get inventory items with low stock alert
  async getLowStockItems() {
    try {
      const { data, error } = await supabase
        .from('inventory_with_status')
        .select('*')
        .in('calculated_status', ['Low Stock', 'Out of Stock'])
        .order('available_length', { ascending: true })

      return { data, error }
    } catch (error) {
      console.error('Error fetching low stock items:', error)
      return { data: null, error: error.message }
    }
  },

  // ✅ NEW: Get inventory items by brand with calculated status
  async getInventoryByBrand(brandName) {
    try {
      const { data, error } = await supabase
        .from('inventory_with_status')
        .select('*')
        .eq('brand_name', brandName)
        .order('available_length', { ascending: true })

      return { data, error }
    } catch (error) {
      console.error('Error fetching inventory by brand:', error)
      return { data: null, error: error.message }
    }
  },

  // ✅ NEW: Get inventory summary with status counts
  async getInventorySummary() {
    try {
      const { data, error } = await supabase
        .from('inventory_with_status')
        .select('calculated_status, available_length, brand_name')

      if (error) throw error

      const summary = {
        total_items: data.length,
        available_count: data.filter(item => item.calculated_status === 'Available').length,
        low_stock_count: data.filter(item => item.calculated_status === 'Low Stock').length,
        out_of_stock_count: data.filter(item => item.calculated_status === 'Out of Stock').length,
        total_length: data.reduce((sum, item) => sum + parseFloat(item.available_length || 0), 0),
        brands: [...new Set(data.map(item => item.brand_name))]
      }

      return { data: summary, error: null }
    } catch (error) {
      console.error('Error fetching inventory summary:', error)
      return { data: null, error: error.message }
    }
  }

}
