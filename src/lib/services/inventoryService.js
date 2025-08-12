import { supabase } from '../../../../backend/config/supabase.js'

export class InventoryService {
  static async getAllItems() {
    try {
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async getItemById(id) {
    try {
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async createItem(itemData) {
    try {
      const { data, error } = await supabase
        .from('inventory')
        .insert(itemData)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async updateItem(id, itemData) {
    try {
      const { data, error } = await supabase
        .from('inventory')
        .update({ ...itemData, last_updated: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async deleteItem(id) {
    try {
      const { error } = await supabase
        .from('inventory')
        .delete()
        .eq('id', id)

      if (error) throw error
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async getLowStockItems() {
    try {
      const { data: settings, error: settingsError } = await supabase
        .from('inventory_settings')
        .select('*')

      if (settingsError) throw settingsError

      const lowStockItems = settings.filter(item =>
        item.current_stock <= item.alert_level
      )

      return { success: true, data: lowStockItems }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}