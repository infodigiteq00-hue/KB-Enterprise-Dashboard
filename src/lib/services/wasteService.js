// import { supabase } from '../../../../backend/config/supabase.js'

// export class WasteService {
//   static async getAllWasteRecords() {
//     try {
//       const { data, error } = await supabase
//         .from('waste_records')
//         .select('*')
//         .order('date', { ascending: false })

//       if (error) throw error
//       return { success: true, data }
//     } catch (error) {
//       return { success: false, error: error.message }
//     }
//   }

//   static async createWasteRecord(wasteData) {
//     try {
//       const { data, error } = await supabase
//         .from('waste_records')
//         .insert(wasteData)
//         .select()
//         .single()

//       if (error) throw error
//       return { success: true, data }
//     } catch (error) {
//       return { success: false, error: error.message }
//     }
//   }

//   static async getWasteByDateRange(startDate, endDate) {
//     try {
//       const { data, error } = await supabase
//         .from('waste_records')
//         .select('*')
//         .gte('date', startDate)
//         .lte('date', endDate)
//         .order('date', { ascending: false })

//       if (error) throw error

//       const totalWaste = data.reduce((sum, record) => 
//         sum + parseFloat(record.quantity), 0
//       )

//       return { 
//         success: true, 
//         data: { 
//           records: data, 
//           totalWaste,
//           bySource: this.groupBySource(data),
//           byType: this.groupByType(data)
//         } 
//       }
//     } catch (error) {
//       return { success: false, error: error.message }
//     }
//   }

//   static async getWasteBySource(source) {
//     try {
//       const { data, error } = await supabase
//         .from('waste_records')
//         .select('*')
//         .eq('source', source)
//         .order('date', { ascending: false })

//       if (error) throw error
//       return { success: true, data }
//     } catch (error) {
//       return { success: false, error: error.message }
//     }
//   }

//   static groupBySource(data) {
//     return data.reduce((acc, record) => {
//       const source = record.source
//       if (!acc[source]) {
//         acc[source] = { quantity: 0, count: 0 }
//       }
//       acc[source].quantity += parseFloat(record.quantity)
//       acc[source].count += 1
//       return acc
//     }, {})
//   }

//   static groupByType(data) {
//     return data.reduce((acc, record) => {
//       const type = record.waste_type
//       if (!acc[type]) {
//         acc[type] = { quantity: 0, count: 0 }
//       }
//       acc[type].quantity += parseFloat(record.quantity)
//       acc[type].count += 1
//       return acc
//     }, {})
//   }
// }

import { supabase } from '../../../../backend/config/supabase.js'

export class WasteService {
  static async getAllWasteRecords() {
    try {
      const { data, error } = await supabase
        .from('waste')  // Changed from 'waste_records' to 'waste'
        .select('*')
        .order('date', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async createWasteRecord(wasteData) {
    try {
      const { data, error } = await supabase
        .from('waste')  // Changed from 'waste_records' to 'waste'
        .insert(wasteData)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // Update waste record
  static async updateWasteRecord(id, updates) {
    try {
      const { data, error } = await supabase
        .from('waste')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // Delete waste record (mark as used)
  static async deleteWasteRecord(id) {
    try {
      const { data, error } = await supabase
        .from('waste')
        .delete()
        .eq('id', id)

      if (error) throw error
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async getWasteByDateRange(startDate, endDate) {
    try {
      const { data, error } = await supabase
        .from('waste')  // Changed from 'waste_records' to 'waste'
        .select('*')
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false })

      if (error) throw error

      const totalWaste = data.reduce((sum, record) =>
        sum + parseFloat(record.quantity), 0
      )

      return {
        success: true,
        data: {
          records: data,
          totalWaste,
          bySource: this.groupBySource(data),
          byType: this.groupByType(data)
        }
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async getWasteBySource(source) {
    try {
      const { data, error } = await supabase
        .from('waste')  // Changed from 'waste_records' to 'waste'
        .select('*')
        .eq('source', source)
        .order('date', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static groupBySource(data) {
    return data.reduce((acc, record) => {
      const source = record.source
      if (!acc[source]) {
        acc[source] = { quantity: 0, count: 0 }
      }
      acc[source].quantity += parseFloat(record.quantity)
      acc[source].count += 1
      return acc
    }, {})
  }

  static groupByType(data) {
    return data.reduce((acc, record) => {
      const type = record.waste_type
      if (!acc[type]) {
        acc[type] = { quantity: 0, count: 0 }
      }
      acc[type].quantity += parseFloat(record.quantity)
      acc[type].count += 1
      return acc
    }, {})
  }
}