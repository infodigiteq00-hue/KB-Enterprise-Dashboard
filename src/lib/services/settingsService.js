import { supabase } from '../../../../backend/config/supabase.js'

export class SettingsService {
  static async getAllSettings() {
    try {
      const { data, error } = await supabase
        .from('inventory_settings')
        .select('*')
        .order('material_name', { ascending: true })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async updateSetting(id, settingData) {
    try {
      const { data, error } = await supabase
        .from('inventory_settings')
        .update({ ...settingData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async createSetting(settingData) {
    try {
      const { data, error } = await supabase
        .from('inventory_settings')
        .insert(settingData)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async getAlerts() {
    try {
      const { data, error } = await supabase
        .from('inventory_settings')
        .select('*')
        .filter('current_stock', 'lte', 'alert_level')

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}