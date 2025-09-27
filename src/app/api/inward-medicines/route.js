import pool from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await pool.query(`
      SELECT im.id, u.username AS vendor_name, m.name AS medicine_name, im.quantity, im.status, im.created_at
      FROM inward_medicines im
      LEFT JOIN users u ON im.vendor_id = u.id
      LEFT JOIN medicines m ON im.medicine_id = m.id
      ORDER BY im.id DESC
    `);
    return new Response(JSON.stringify(rows), { status: 200 });
  } catch (error) {
    console.error("GET Error:", error);
    return new Response(JSON.stringify({ error: "Database fetch error" }), { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { vendor_id, medicine_id, quantity, status } = body;

    const [result] = await pool.query(
      `INSERT INTO inward_medicines (vendor_id, medicine_id, quantity, status) VALUES (?, ?, ?, ?)`,
      [vendor_id, medicine_id, quantity, status || "active"]
    );

    const [rows] = await pool.query("SELECT * FROM inward_medicines WHERE id = ?", [result.insertId]);

    return new Response(JSON.stringify(rows[0]), { status: 201 });
  } catch (error) {
    console.error("POST Error:", error);
    return new Response(JSON.stringify({ error: "Database insert error" }), { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, quantity, status } = body;

    await pool.query("UPDATE inward_medicines SET quantity = ?, status = ? WHERE id = ?", [
      quantity,
      status,
      id,
    ]);

    const [rows] = await pool.query("SELECT * FROM inward_medicines WHERE id = ?", [id]);

    return new Response(JSON.stringify(rows[0]), { status: 200 });
  } catch (error) {
    console.error("PUT Error:", error);
    return new Response(JSON.stringify({ error: "Database update error" }), { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const body = await req.json();
    const { id } = body;

    await pool.query("DELETE FROM inward_medicines WHERE id = ?", [id]);

    return new Response(JSON.stringify({ message: "Deleted successfully" }), { status: 200 });
  } catch (error) {
    console.error("DELETE Error:", error);
    return new Response(JSON.stringify({ error: "Database delete error" }), { status: 500 });
  }
}
