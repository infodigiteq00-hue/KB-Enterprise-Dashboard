import { supabase } from '../supabase';

export class ManufacturingService {
  static async getAllRecords() {
    try {
      const { data, error } = await supabase
        .from('manufacturing')
        .select(`
          *,
          manufacturing_raw_materials(*),
          manufactured_pieces(*)
        `)
        .order('date', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async getRecordById(id) {
    try {
      const { data, error } = await supabase
        .from('manufacturing')
        .select(`
          *,
          manufacturing_raw_materials(*),
          manufactured_pieces(*)
        `)
        .eq('id', id)
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async createRecord(recordData) {
    try {
      const {
        raw_materials = [],
        manufactured_pieces = [],
        ...mainRecord
      } = recordData

      // Get first raw material for main record
      const firstRawMaterial = raw_materials[0] || {}

      console.log('Creating record with first raw material:', firstRawMaterial)

      // Insert main record with raw material data
      const { data: record, error: recordError } = await supabase
        .from('manufacturing')
        .insert({
          ...mainRecord,
          // Store first raw material data in main table
          raw_material_name: firstRawMaterial.material_name || null,
          quantity: firstRawMaterial.quantity ? parseFloat(firstRawMaterial.quantity) : null,
          unit: firstRawMaterial.unit || null,
          remarks: firstRawMaterial.remarks || null
        })
        .select()
        .single()

      if (recordError) {
        console.error('Record insertion error:', recordError)
        throw recordError
      }

      console.log('Inserted record with raw material data:', record)

      // Insert remaining raw materials (if more than 1) in separate table
      if (raw_materials.length > 1) {
        const remainingMaterials = raw_materials.slice(1).map(material => ({
          manufacturing_record_id: record.id,
          material_name: material.material_name,
          quantity: parseFloat(material.quantity),
          unit: material.unit,
          remarks: material.remarks || ''
        }))

        const { error: materialsError } = await supabase
          .from('manufacturing_raw_materials')
          .insert(remainingMaterials)

        if (materialsError) {
          console.error('Additional raw materials insertion error:', materialsError)
          throw materialsError
        }
        console.log('Inserted additional raw materials:', remainingMaterials)
      }

      // Insert manufactured pieces
      if (manufactured_pieces.length > 0) {
        const piecesData = manufactured_pieces.map(piece => ({
          manufacturing_record_id: record.id,
          length_size: parseFloat(piece.length_size),
          quantity: parseInt(piece.quantity),
          unit: piece.unit || 'meters'
        }))

        const { error: piecesError } = await supabase
          .from('manufactured_pieces')
          .insert(piecesData)

        if (piecesError) {
          console.error('Manufactured pieces insertion error:', piecesError)
          throw piecesError
        }
        console.log('Inserted manufactured pieces:', piecesData)
      }

      // *** NEW: Transfer to Sales Inventory ***
      // Pehle inserted pieces ko retrieve karo
      const { data: insertedPieces, error: piecesRetrieveError } = await supabase
        .from('manufactured_pieces')
        .select('*')
        .eq('manufacturing_record_id', record.id)

      if (piecesRetrieveError) {
        console.error('Error retrieving manufactured pieces:', piecesRetrieveError)
      } else {
        await this.transferToSalesInventory(record.id, record, insertedPieces);
      }

      return { success: true, data: record }
    } catch (error) {
      console.error('ManufacturingService createRecord error:', error)
      return { success: false, error: error.message }
    }
  }

  // *** NEW FUNCTION: Manufacturing se Sales me transfer ***
  static async transferToSalesInventory(manufacturingId, record, manufacturedPieces) {
    try {
      console.log('Transferring to sales inventory...')

      const salesEntries = []

      // Har piece type ke liye individual entries banao
      manufacturedPieces.forEach(piece => {
        const quantity = parseInt(piece.quantity)

        // Jitni quantity utni individual entries
        for (let i = 0; i < quantity; i++) {
          salesEntries.push({
            manufacturing_record_id: manufacturingId,
            product_name: record.product_name,
            brand_name: record.brand_name,
            length_size: parseFloat(piece.length_size),
            quantity: 1, // Har entry me 1 piece
            unit: piece.unit || 'meters',
            manufacturing_date: record.date,
            status: 'available', // available, sold, reserved
            cost_per_unit: this.calculateCostPerUnit(record, piece),
            piece_number: i + 1, // Piece numbering (1, 2, 3...)
            created_at: new Date().toISOString()
          })
        }
      })

      console.log(`Creating ${salesEntries.length} individual pieces for sales`)

      // Sales inventory table me insert karo
      const { data: salesData, error: salesError } = await supabase
        .from('sales_inventory')
        .insert(salesEntries)
        .select()

      if (salesError) {
        console.error('Sales inventory insertion error:', salesError)
        throw salesError
      }

      console.log('Successfully transferred to sales inventory:', salesData)
      return { success: true, data: salesData }

    } catch (error) {
      console.error('Transfer to sales inventory error:', error)
      return { success: false, error: error.message }
    }
  }

  // *** Helper function: Cost calculation ***
  static calculateCostPerUnit(record, piece) {
    try {
      // Total raw material cost
      const totalRawMaterialCost = record.total_raw_material || 0

      // Total manufactured quantity
      const totalManufactured = record.total_manufactured || 1

      // Per unit cost = Total cost / Total manufactured
      const costPerUnit = totalRawMaterialCost / totalManufactured

      return parseFloat(costPerUnit.toFixed(2))
    } catch (error) {
      console.log('Cost calculation error, using default:', error)
      return 0
    }
  }

  // *** NEW: Get available inventory for sales ***
  static async getAvailableInventory() {
    try {
      const { data, error } = await supabase
        .from('sales_inventory')
        .select('*')
        .eq('status', 'available')
        .gt('available_quantity', 0)
        .order('manufacturing_date', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // *** NEW: Update inventory after sale ***
  static async updateInventoryAfterSale(inventoryId) {
    try {
      // Simply mark the piece as sold
      const { data, error } = await supabase
        .from('sales_inventory')
        .update({
          status: 'sold',
          sold_at: new Date().toISOString()
        })
        .eq('id', inventoryId)
        .select()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async getDailyProduction(date) {
    try {
      const { data, error } = await supabase
        .from('manufacturing')
        .select('*')
        .eq('date', date)

      if (error) throw error

      const totalProduced = data.reduce((sum, record) =>
        sum + record.total_manufactured, 0
      )
      const totalWaste = data.reduce((sum, record) =>
        sum + record.total_waste, 0
      )

      return {
        success: true,
        data: {
          records: data,
          totalProduced,
          totalWaste
        }
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}