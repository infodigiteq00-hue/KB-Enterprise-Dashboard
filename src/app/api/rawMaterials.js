import { supabase } from '../config/supabase.js'

export default async function handler(req, res) {
  const { method } = req

  switch (method) {
    case 'GET':
      try {
        const { data, error } = await supabase
          .from('raw_materials')
          .select('*')
          .order('material_name', { ascending: true })

        if (error) throw error
        res.status(200).json({ success: true, data })
      } catch (error) {
        res.status(500).json({ success: false, error: error.message })
      }
      break

    case 'POST':
      try {
        const { material_name, current_quantity, unit, remarks } = req.body

        const { data, error } = await supabase
          .from('raw_materials')
          .insert({
            material_name,
            current_quantity: current_quantity || 0,
            unit,
            remarks
          })
          .select()

        if (error) throw error
        res.status(201).json({ success: true, data })
      } catch (error) {
        res.status(500).json({ success: false, error: error.message })
      }
      break

    case 'PUT':
      try {
        const { id, material_name, current_quantity, unit, remarks } = req.body

        // If only current_quantity is provided, update only quantity (for manufacturing use)
        if (current_quantity !== undefined && !material_name && !unit) {
          const { data, error } = await supabase
            .from('raw_materials')
            .update({
              current_quantity: parseFloat(current_quantity),
              updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()

          if (error) throw error
          return res.status(200).json({ success: true, data, message: 'Quantity updated successfully' })
        }

        // Full update (for editing material details)
        const { data, error } = await supabase
          .from('raw_materials')
          .update({
            material_name,
            current_quantity: parseFloat(current_quantity),
            unit,
            remarks,
            updated_at: new Date().toISOString()
          })
          .eq('id', id)
          .select()

        if (error) throw error
        res.status(200).json({ success: true, data })
      } catch (error) {
        res.status(500).json({ success: false, error: error.message })
      }
      break

    // New PATCH method specifically for quantity updates from manufacturing
    case 'PATCH':
      try {
        const { updates } = req.body // Array of {id, quantity_to_subtract}

        if (!Array.isArray(updates)) {
          return res.status(400).json({ success: false, error: 'Updates must be an array' })
        }

        const updatePromises = updates.map(async (update) => {
          const { id, quantity_to_subtract } = update

          // Get current quantity first
          const { data: currentData, error: fetchError } = await supabase
            .from('raw_materials')
            .select('current_quantity')
            .eq('id', id)
            .single()

          if (fetchError) throw fetchError

          // Calculate new quantity (ensure it doesn't go negative)
          const newQuantity = Math.max(0, parseFloat(currentData.current_quantity) - parseFloat(quantity_to_subtract))

          // Update the quantity
          const { data, error } = await supabase
            .from('raw_materials')
            .update({
              current_quantity: newQuantity,
              updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()

          if (error) throw error
          return { id, oldQuantity: currentData.current_quantity, newQuantity, data }
        })

        const results = await Promise.all(updatePromises)
        res.status(200).json({
          success: true,
          data: results,
          message: 'Raw material quantities updated successfully'
        })
      } catch (error) {
        res.status(500).json({ success: false, error: error.message })
      }
      break

    case 'DELETE':
      try {
        const { id } = req.query

        const { error } = await supabase
          .from('raw_materials')
          .delete()
          .eq('id', id)

        if (error) throw error
        res.status(200).json({ success: true, message: 'Raw material deleted successfully' })
      } catch (error) {
        res.status(500).json({ success: false, error: error.message })
      }
      break

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])
      res.status(405).end(`Method ${method} Not Allowed`)
  }
}