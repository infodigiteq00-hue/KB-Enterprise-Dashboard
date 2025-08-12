import { supabase } from '../../../../backend/config/supabase.js'

export class RawMaterialService {
  static async getAllMaterials() {
    try {
      const { data, error } = await supabase
        .from('raw_materials')
        .select('*')
        .order('material_name', { ascending: true })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async getMaterialById(id) {
    try {
      const { data, error } = await supabase
        .from('raw_materials')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async createMaterial(materialData) {
    try {
      const { data, error } = await supabase
        .from('raw_materials')
        .insert(materialData)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async updateMaterial(id, materialData) {
    try {
      const { data, error } = await supabase
        .from('raw_materials')
        .update({ ...materialData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  static async updateStock(id, quantity, operation = 'subtract') {
    try {
      const { data: material, error: fetchError } = await supabase
        .from('raw_materials')
        .select('current_quantity')
        .eq('id', id)
        .single()

      if (fetchError) throw fetchError

      const newQuantity = operation === 'add'
        ? material.current_quantity + quantity
        : material.current_quantity - quantity

      const { data, error } = await supabase
        .from('raw_materials')
        .update({
          current_quantity: Math.max(0, newQuantity),
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}