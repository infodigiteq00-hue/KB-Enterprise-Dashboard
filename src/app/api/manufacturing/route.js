import { supabase } from '@/lib/supabase';

export async function POST(request) {
  try {
    const body = await request.json();

    const {
      id,
      brand_name,
      product_name,
      manufacturing_raw_materials,
      manufactured_pieces,
      total_raw_material,
      total_manufactured,
      total_waste,
      date
    } = body;

    console.log('API received data:', body);


    const { data, error } = await supabase
      .from('manufacturing')
      .insert([
        {
          id,
          brand_name,
          product_name,
          manufacturing_raw_materials,
          manufactured_pieces,
          total_raw_material,
          total_manufactured,
          total_waste,
          date,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select();

    if (error) {
      console.error('Database error:', error);
      return Response.json({
        success: false,
        error: error.message
      }, { status: 500 });
    }

    console.log('Data inserted successfully:', data);

    return Response.json({
      success: true,
      data: data[0]
    });

  } catch (error) {
    console.error('API error:', error);
    return Response.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const { data, error } = await supabase
      .from('manufacturing')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      console.error('Database error:', error);
      return Response.json({
        success: false,
        error: error.message
      }, { status: 500 });
    }

    // ✅ Parse JSON columns for frontend
    const formattedData = data.map(item => ({
      ...item,
      // Parse JSON strings back to arrays
      manufacturing_raw_materials: typeof item.manufacturing_raw_materials === 'string'
        ? JSON.parse(item.manufacturing_raw_materials)
        : (item.manufacturing_raw_materials || []),
      manufactured_pieces: typeof item.manufactured_pieces === 'string'
        ? JSON.parse(item.manufactured_pieces)
        : (item.manufactured_pieces || [])
    }));

    return Response.json({
      success: true,
      data: formattedData
    });

  } catch (error) {
    console.error('API error:', error);
    return Response.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}