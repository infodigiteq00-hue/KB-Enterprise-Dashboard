import { supabase } from '../../../../backend/config/supabase.js'

export class SalesService {
  static async getAllSales() {
    try {
      const { data, error } = await supabase
        .from('sales')
        .select('*')
        .order('date', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async getSaleById(id) {
    try {
      const { data, error } = await supabase
        .from('sales')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async createSale(saleData) {
    try {
      // ✅ FIXED: Make sure to use 'id' field
      const dataToInsert = {
        id: saleData.id || `SALE-${Date.now()}`,    // ✅ FIXED: using 'id'
        customer: saleData.customer,
        customer_details: saleData.customer_details,
        product_brand: saleData.product_brand,
        product_name: saleData.product_name,
        requested: saleData.requested,
        sold: saleData.sold,
        price_meter: saleData.price_meter,
        subtotal: saleData.subtotal,
        total_amount: saleData.total_amount,
        date: saleData.date,
        remarks: saleData.remarks
      }

      const { data, error } = await supabase
        .from('sales')
        .insert([dataToInsert])
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async updateSale(id, saleData) {
    try {
      const { data, error } = await supabase
        .from('sales')
        .update({
          customer: saleData.customer,
          customer_details: saleData.customer_details,
          product_brand: saleData.product_brand,
          product_name: saleData.product_name,
          requested: saleData.requested,
          sold: saleData.sold,
          price_meter: saleData.price_meter,
          subtotal: saleData.subtotal,
          total_amount: saleData.total_amount,
          date: saleData.date,
          remarks: saleData.remarks
        })
        .eq('id', id)          // ✅ FIXED: using 'id' not 'sale_id'
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async deleteSale(id) {
    try {
      const { data, error } = await supabase
        .from('sales')
        .delete()
        .eq('id', id)          // ✅ FIXED: using 'id' not 'sale_id'
        .select()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async getDailySales(date) {
    try {
      const { data, error } = await supabase
        .from('sales')
        .select('*')
        .eq('date', date)

      if (error) throw error

      const totalSales = data.reduce((sum, sale) =>
        sum + parseFloat(sale.total_amount), 0
      )
      const totalLength = data.reduce((sum, sale) =>
        sum + parseFloat(sale.sold), 0
      )

      return {
        success: true,
        data: {
          records: data,
          totalSales,
          totalLength,
          count: data.length
        }
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async getMonthlySales(year, month) {
    try {
      const startDate = `${year}-${month.toString().padStart(2, '0')}-01`
      const endDate = new Date(year, month, 0).toISOString().split('T')[0]

      const { data, error } = await supabase
        .from('sales')
        .select('*')
        .gte('date', startDate)
        .lte('date', endDate)

      if (error) throw error

      const totalSales = data.reduce((sum, sale) =>
        sum + parseFloat(sale.total_amount), 0
      )

      return { success: true, data: { records: data, totalSales } }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}