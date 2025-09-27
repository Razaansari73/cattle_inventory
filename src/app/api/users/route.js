import pool from "@/lib/db";

export async function GET(req) {
    try {
        const [rows] = await pool.query("SELECT * FROM users ORDER BY id ASC");
        return new Response(JSON.stringify(rows), { status: 200 });
    } catch (err) {
        console.error(err);
        return new Response(JSON.stringify({ error: "Failed to fetch users" }), { status: 500 });
    }
}

export async function POST(req) {
    try {
        const { username, role, status } = await req.json();
        const [result] = await pool.query(
            "INSERT INTO users (username, role, status) VALUES (?, ?, ?)", [username, role, status]
        );
        const [newUser] = await pool.query("SELECT * FROM users WHERE id = ?", [result.insertId]);
        return new Response(JSON.stringify(newUser[0]), { status: 200 });
    } catch (err) {
        console.error(err);
        return new Response(JSON.stringify({ error: "Failed to create user" }), { status: 500 });
    }
}