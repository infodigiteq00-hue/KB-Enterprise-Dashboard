// import { supabase } from '../config/supabase.js'

// export default async function handler(req, res) {
//   const { method } = req

//   switch (method) {
//     case 'GET':
//       try {
//         const { data, error } = await supabase
//           .from('sales')
//           .select('*')
//           .order('date', { ascending: false })

//         if (error) throw error
//         res.status(200).json({ success: true, data })
//       } catch (error) {
//         res.status(500).json({ success: false, error: error.message })
//       }
//       break

//     case 'POST':
//       try {
//         const {
//           id,                 // ✅ FIXED: using 'id' instead of 'sale_id'
//           customer_id,
//           customer,
//           customer_details,
//           product_brand,
//           product_name,
//           requested,
//           sold,
//           price_meter,
//           subtotal,
//           total_amount,
//           date,
//           remarks,
//           inventory_id,
//           remaining_stock,
//           waste_generated
//         } = req.body

//         // Insert sale record - ✅ FIXED: using 'id' field
//         const { data: saleRecord, error: saleError } = await supabase
//           .from('sales')
//           .insert({
//             id: id,                     // ✅ FIXED: using 'id' not 'sale_id'
//             customer_id,
//             customer,
//             customer_details,
//             product_brand,
//             product_name,
//             requested,
//             sold,
//             price_meter,
//             subtotal,
//             total_amount,
//             date,
//             remarks
//           })
//           .select()

//         if (saleError) throw saleError

//         // Update inventory if inventory_id provided
//         if (inventory_id) {
//           const { error: inventoryError } = await supabase
//             .from('inventory')
//             .update({
//               available_length: remaining_stock,
//               last_updated: new Date().toISOString()
//             })
//             .eq('id', inventory_id)

//           if (inventoryError) throw inventoryError
//         }

//         // Record waste if any
//         if (waste_generated > 0) {
//           const { error: wasteError } = await supabase
//             .from('waste')
//             .insert({
//               date,
//               source: 'Sales',
//               product_name,
//               waste_type: 'Cut-off',
//               quantity: waste_generated,
//               unit: 'meters',
//               reason: 'Sales cutting waste',
//               disposal_method: 'Recycle'
//             })

//           if (wasteError) throw wasteError
//         }

//         res.status(201).json({ success: true, data: saleRecord })
//       } catch (error) {
//         res.status(500).json({ success: false, error: error.message })
//       }
//       break

//     case 'PUT':
//       try {
//         const { id } = req.query
//         const {
//           customer,
//           customer_details,
//           product_brand,
//           product_name,
//           requested,
//           sold,
//           price_meter,
//           subtotal,
//           total_amount,
//           date,
//           remarks
//         } = req.body

//         // Update sale record
//         const { data: updatedSale, error: updateError } = await supabase
//           .from('sales')
//           .update({
//             customer,
//             customer_details,
//             product_brand,
//             product_name,
//             requested,
//             sold,
//             price_meter,
//             subtotal,
//             total_amount,
//             date,
//             remarks
//           })
//           .eq('id', id)
//           .select()

//         if (updateError) throw updateError
//         res.status(200).json({ success: true, data: updatedSale })
//       } catch (error) {
//         res.status(500).json({ success: false, error: error.message })
//       }
//       break

//     case 'DELETE':
//       try {
//         const { id } = req.query

//         const { data: deletedSale, error: deleteError } = await supabase
//           .from('sales')
//           .delete()
//           .eq('id', id)
//           .select()

//         if (deleteError) throw deleteError
//         res.status(200).json({ success: true, data: deletedSale })
//       } catch (error) {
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
        const { data, error } = await supabase
          .from('sales')
          .select('*')
          .order('date', { ascending: false })

        if (error) throw error
        res.status(200).json({ success: true, data })
      } catch (error) {
        res.status(500).json({ success: false, error: error.message })
      }
      break

    case 'POST':
      try {
        const {
          id,
          customer_id,
          customer,
          customer_details,
          product_brand,
          product_name,
          requested,
          sold,
          price_meter,
          subtotal,
          total_amount,
          date,
          remarks,
          inventory_id,
          remaining_stock,
          waste_generated,
          // ✅ NEW: Support for multiple pieces from same product
          pieces_data // Array of individual piece sales
        } = req.body

        let saleRecords = []

        // ✅ NEW: Handle multiple pieces if provided
        if (pieces_data && Array.isArray(pieces_data) && pieces_data.length > 0) {
          // Process each piece as separate sale record
          for (const piece of pieces_data) {
            const { data: saleRecord, error: saleError } = await supabase
              .from('sales')
              .insert({
                id: piece.id || `SALE-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                customer_id: piece.customer_id || customer_id,
                customer: piece.customer || customer,
                customer_details: piece.customer_details || customer_details,
                product_brand: piece.product_brand || product_brand,
                product_name: piece.product_name || product_name,
                requested: parseFloat(piece.requested || requested),
                sold: parseFloat(piece.sold || sold),
                price_meter: parseFloat(piece.price_meter || price_meter),
                subtotal: parseFloat(piece.subtotal || subtotal),
                total_amount: parseFloat(piece.total_amount || total_amount),
                date: piece.date || date,
                remarks: piece.remarks || remarks
              })
              .select()

            if (saleError) throw saleError
            saleRecords.push(saleRecord[0])

            // Update corresponding inventory item
            if (piece.inventory_id) {
              const { error: inventoryError } = await supabase
                .from('inventory')
                .update({
                  available_length: parseFloat(piece.remaining_stock || 0),
                  last_updated: new Date().toISOString(),
                  status: parseFloat(piece.remaining_stock || 0) <= 0 ? 'Sold' : 'Available'
                })
                .eq('id', piece.inventory_id)

              if (inventoryError) throw inventoryError
            }

            // Record waste if any
            if (piece.waste_generated && parseFloat(piece.waste_generated) > 0) {
              const { error: wasteError } = await supabase
                .from('waste')
                .insert({
                  date: piece.date || date,
                  source: 'Sales',
                  product_name: piece.product_name || product_name,
                  waste_type: 'Cut-off',
                  quantity: parseFloat(piece.waste_generated),
                  unit: 'meters',
                  reason: 'Sales cutting waste',
                  disposal_method: 'Recycle'
                })

              if (wasteError) throw wasteError
            }
          }

          res.status(201).json({
            success: true,
            data: saleRecords,
            message: `${saleRecords.length} individual piece sales recorded successfully`
          })
        } else {
          // ✅ EXISTING: Handle single sale record (keep existing functionality)
          const { data: saleRecord, error: saleError } = await supabase
            .from('sales')
            .insert({
              id: id,
              customer_id,
              customer,
              customer_details,
              product_brand,
              product_name,
              requested,
              sold,
              price_meter,
              subtotal,
              total_amount,
              date,
              remarks
            })
            .select()

          if (saleError) throw saleError

          // Update inventory if inventory_id provided
          if (inventory_id) {
            const { error: inventoryError } = await supabase
              .from('inventory')
              .update({
                available_length: remaining_stock,
                last_updated: new Date().toISOString()
              })
              .eq('id', inventory_id)

            if (inventoryError) throw inventoryError
          }

          // Record waste if any
          if (waste_generated > 0) {
            const { error: wasteError } = await supabase
              .from('waste')
              .insert({
                date,
                source: 'Sales',
                product_name,
                waste_type: 'Cut-off',
                quantity: waste_generated,
                unit: 'meters',
                reason: 'Sales cutting waste',
                disposal_method: 'Recycle'
              })

            if (wasteError) throw wasteError
          }

          res.status(201).json({ success: true, data: saleRecord })
        }
      } catch (error) {
        res.status(500).json({ success: false, error: error.message })
      }
      break

    case 'PUT':
      try {
        const { id } = req.query
        const {
          customer,
          customer_details,
          product_brand,
          product_name,
          requested,
          sold,
          price_meter,
          subtotal,
          total_amount,
          date,
          remarks
        } = req.body

        // Update sale record
        const { data: updatedSale, error: updateError } = await supabase
          .from('sales')
          .update({
            customer,
            customer_details,
            product_brand,
            product_name,
            requested,
            sold,
            price_meter,
            subtotal,
            total_amount,
            date,
            remarks
          })
          .eq('id', id)
          .select()

        if (updateError) throw updateError
        res.status(200).json({ success: true, data: updatedSale })
      } catch (error) {
        res.status(500).json({ success: false, error: error.message })
      }
      break

    case 'DELETE':
      try {
        const { id } = req.query

        const { data: deletedSale, error: deleteError } = await supabase
          .from('sales')
          .delete()
          .eq('id', id)
          .select()

        if (deleteError) throw deleteError
        res.status(200).json({ success: true, data: deletedSale })
      } catch (error) {
        res.status(500).json({ success: false, error: error.message })
      }
      break

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
      res.status(405).end(`Method ${method} Not Allowed`)
  }
}