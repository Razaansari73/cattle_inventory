import pool from "@/lib/db";

export async function GET(req, { params }) {
  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [params.id]);
    if (!rows.length) return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });
    return new Response(JSON.stringify(rows[0]), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Failed to fetch user" }), { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const { username, role, status } = await req.json();
    await pool.query("UPDATE users SET username = ?, role = ?, status = ? WHERE id = ?", [username, role, status, params.id]);
    const [updated] = await pool.query("SELECT * FROM users WHERE id = ?", [params.id]);
    return new Response(JSON.stringify(updated[0]), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Failed to update user" }), { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await pool.query("DELETE FROM users WHERE id = ?", [params.id]);
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Failed to delete user" }), { status: 500 });
  }
}
