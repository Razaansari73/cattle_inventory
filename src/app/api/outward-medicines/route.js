import pool from "@/lib/db";

// GET: Fetch outward medicines with manager + medicine names
export async function GET(req) {
  try {
    const [rows] = await pool.query(`
      SELECT om.id, 
             om.vendor_id, 
             om.medicine_id,
             u.username AS manager, 
             m.name AS medicine, 
             om.quantity, 
             om.created_at, 
             om.updated_at
      FROM outward_medicines om
      LEFT JOIN users u ON om.vendor_id = u.id
      LEFT JOIN medicines m ON om.medicine_id = m.id
      ORDER BY om.id DESC
    `);
    return new Response(JSON.stringify(rows), { status: 200 });
  } catch (err) {
    console.error("GET Error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

// POST: Insert new outward medicine
export async function POST(req) {
  try {
    const body = await req.json();
    const { vendor_id, medicine_id, quantity } = body;

    if (!vendor_id || !medicine_id || !quantity) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), { status: 400 });
    }

    const [result] = await pool.query(
      `INSERT INTO outward_medicines (vendor_id, medicine_id, quantity, created_at, updated_at)
       VALUES (?, ?, ?, NOW(), NOW())`,
      [vendor_id, medicine_id, quantity]
    );

    return new Response(JSON.stringify({ success: true, id: result.insertId }), { status: 201 });
  } catch (err) {
    console.error("POST Error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

// PUT: Update existing outward medicine
export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, vendor_id, medicine_id, quantity } = body;

    if (!id || !vendor_id || !medicine_id || !quantity) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), { status: 400 });
    }

    await pool.query(
      `UPDATE outward_medicines 
       SET vendor_id = ?, medicine_id = ?, quantity = ?, updated_at = NOW()
       WHERE id = ?`,
      [vendor_id, medicine_id, quantity, id]
    );

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err) {
    console.error("PUT Error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
