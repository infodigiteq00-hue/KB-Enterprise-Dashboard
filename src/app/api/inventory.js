// import { supabase } from '../config/supabase.js'

// export default async function handler(req, res) {
//   const { method } = req

//   switch (method) {
//     case 'GET':
//       try {
//         const { data, error } = await supabase
//           .from('inventory')
//           .select('*')
//           .order('created_at', { ascending: false })

//         if (error) throw error
//         res.status(200).json({ success: true, data })
//       } catch (error) {
//         console.error('API Error - GET:', error)
//         res.status(500).json({ success: false, error: error.message })
//       }
//       break

//     case 'POST':
//       try {
//         const { brand_name, product_name, req_length, available_length, price_per_meter } = req.body

//         // ✅ VALIDATION: Check required fields
//         if (!brand_name || !product_name || !available_length || !price_per_meter) {
//           return res.status(400).json({
//             success: false,
//             error: 'Missing required fields: brand_name, product_name, available_length, price_per_meter'
//           })
//         }

//         // ❌ REMOVED: Manual status setting - trigger will handle it automatically
//         const { data, error } = await supabase
//           .from('inventory')
//           .insert({
//             brand_name: brand_name.trim(),
//             product_name: product_name.trim(),
//             req_length: req_length ? parseFloat(req_length) : null,
//             available_length: parseFloat(available_length),
//             price_per_meter: parseFloat(price_per_meter),
//             // ❌ REMOVED: status: status || 'Available' - trigger will set this
//             created_at: new Date().toISOString()
//             // ❌ REMOVED: last_updated - trigger will set this
//           })
//           .select()

//         if (error) throw error
//         res.status(201).json({ success: true, data })
//       } catch (error) {
//         console.error('API Error - POST:', error)
//         res.status(500).json({ success: false, error: error.message })
//       }
//       break

//     case 'PUT':
//       try {
//         const { id, ...updateData } = req.body

//         // ✅ VALIDATION: Check if ID exists
//         if (!id) {
//           return res.status(400).json({ success: false, error: 'Product ID is required' })
//         }

//         // ✅ Clean and validate update data
//         const cleanUpdateData = {}
//         if (updateData.brand_name) cleanUpdateData.brand_name = updateData.brand_name.trim()
//         if (updateData.product_name) cleanUpdateData.product_name = updateData.product_name.trim()
//         if (updateData.req_length !== undefined) cleanUpdateData.req_length = updateData.req_length ? parseFloat(updateData.req_length) : null
//         if (updateData.available_length !== undefined) cleanUpdateData.available_length = parseFloat(updateData.available_length)
//         if (updateData.price_per_meter) cleanUpdateData.price_per_meter = parseFloat(updateData.price_per_meter)

//         // ❌ REMOVED: Manual status update - trigger will handle it
//         // ❌ REMOVED: Manual last_updated - trigger will handle it

//         const { data, error } = await supabase
//           .from('inventory')
//           .update(cleanUpdateData)
//           .eq('id', id)
//           .select()

//         if (error) throw error

//         if (!data || data.length === 0) {
//           return res.status(404).json({ success: false, error: 'Product not found' })
//         }

//         res.status(200).json({ success: true, data })
//       } catch (error) {
//         console.error('API Error - PUT:', error)
//         res.status(500).json({ success: false, error: error.message })
//       }
//       break

//     case 'DELETE':
//       try {
//         const { id } = req.query

//         // ✅ VALIDATION: Check if ID exists
//         if (!id) {
//           return res.status(400).json({ success: false, error: 'Product ID is required' })
//         }

//         // ✅ Check if product exists before deleting
//         const { data: existingProduct, error: checkError } = await supabase
//           .from('inventory')
//           .select('id')
//           .eq('id', id)
//           .single()

//         if (checkError || !existingProduct) {
//           return res.status(404).json({ success: false, error: 'Product not found' })
//         }

//         const { error } = await supabase
//           .from('inventory')
//           .delete()
//           .eq('id', id)

//         if (error) throw error
//         res.status(200).json({ success: true, message: 'Product deleted successfully' })
//       } catch (error) {
//         console.error('API Error - DELETE:', error)
//         res.status(500).json({ success: false, error: error.message })
//       }
//       break

//     default:
//       res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
//       res.status(405).end(`Method ${method} Not Allowed`)
//   }
// }

import { supabase } from '../config/supabase.js'

export default async function handler(req, res) {
  const { method } = req

  switch (method) {
    case 'GET':
      try {
        // Option 1: Use regular table (triggers will handle status)
        const { data, error } = await supabase
          .from('inventory')
          .select('*')
          .order('created_at', { ascending: false })

        // Option 2: Use view for real-time calculated status (recommended)
        // const { data, error } = await supabase
        //   .from('inventory_with_status')
        //   .select('*')
        //   .order('created_at', { ascending: false })

        if (error) throw error
        res.status(200).json({ success: true, data })
      } catch (error) {
        console.error('API Error - GET:', error)
        res.status(500).json({ success: false, error: error.message })
      }
      break

    case 'POST':
      try {
        const { brand_name, product_name, req_length, available_length, price_per_meter } = req.body

        // ✅ VALIDATION: Check required fields
        if (!brand_name || !product_name || !available_length || !price_per_meter) {
          return res.status(400).json({
            success: false,
            error: 'Missing required fields: brand_name, product_name, available_length, price_per_meter'
          })
        }

        // ✅ NO MANUAL STATUS - Trigger will calculate automatically
        const { data, error } = await supabase
          .from('inventory')
          .insert({
            brand_name: brand_name.trim(),
            product_name: product_name.trim(),
            req_length: req_length ? parseFloat(req_length) : null,
            available_length: parseFloat(available_length),
            price_per_meter: parseFloat(price_per_meter),
            created_at: new Date().toISOString()
            // status and last_updated will be set by trigger
          })
          .select()

        if (error) throw error
        res.status(201).json({ success: true, data })
      } catch (error) {
        console.error('API Error - POST:', error)
        res.status(500).json({ success: false, error: error.message })
      }
      break

    case 'PUT':
      try {
        const { id, ...updateData } = req.body

        // ✅ VALIDATION: Check if ID exists
        if (!id) {
          return res.status(400).json({ success: false, error: 'Product ID is required' })
        }

        // ✅ Clean and validate update data
        const cleanUpdateData = {}
        if (updateData.brand_name) cleanUpdateData.brand_name = updateData.brand_name.trim()
        if (updateData.product_name) cleanUpdateData.product_name = updateData.product_name.trim()
        if (updateData.req_length !== undefined) cleanUpdateData.req_length = updateData.req_length ? parseFloat(updateData.req_length) : null
        if (updateData.available_length !== undefined) cleanUpdateData.available_length = parseFloat(updateData.available_length)
        if (updateData.price_per_meter) cleanUpdateData.price_per_meter = parseFloat(updateData.price_per_meter)

        // ✅ IMPORTANT: Don't allow manual status updates
        delete cleanUpdateData.status;

        const { data, error } = await supabase
          .from('inventory')
          .update(cleanUpdateData)
          .eq('id', id)
          .select()

        if (error) throw error

        if (!data || data.length === 0) {
          return res.status(404).json({ success: false, error: 'Product not found' })
        }

        res.status(200).json({ success: true, data })
      } catch (error) {
        console.error('API Error - PUT:', error)
        res.status(500).json({ success: false, error: error.message })
      }
      break

    case 'DELETE':
      try {
        const { id } = req.query

        if (!id) {
          return res.status(400).json({ success: false, error: 'Product ID is required' })
        }

        const { data: existingProduct, error: checkError } = await supabase
          .from('inventory')
          .select('id')
          .eq('id', id)
          .single()

        if (checkError || !existingProduct) {
          return res.status(404).json({ success: false, error: 'Product not found' })
        }

        const { error } = await supabase
          .from('inventory')
          .delete()
          .eq('id', id)

        if (error) throw error
        res.status(200).json({ success: true, message: 'Product deleted successfully' })
      } catch (error) {
        console.error('API Error - DELETE:', error)
        res.status(500).json({ success: false, error: error.message })
      }
      break

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
      res.status(405).end(`Method ${method} Not Allowed`)
  }
}