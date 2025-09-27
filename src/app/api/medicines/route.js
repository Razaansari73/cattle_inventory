import pool from "@/lib/db"; // ✅ MySQL connection

// GET all medicines
export async function GET() {
    try {
        const [rows] = await pool.query("SELECT * FROM medicines ORDER BY id DESC");

        // Map DB columns → frontend columns
        const medicines = rows.map((row) => ({
            id: row.id,
            medicineName: row.name, // DB "name" → medicineName
            deadStock: row.dead_stock, // DB "dead_stock" → deadStock
            status: row.active === "Y" ? "Active" : "Inactive", // Y/N → Active/Inactive
            createdAt: row.created_at,
        }));

        return new Response(JSON.stringify(medicines), { status: 200 });
    } catch (error) {
        console.error("Error fetching medicines:", error);
        return new Response(JSON.stringify({ error: "Database fetch failed" }), {
            status: 500,
        });
    }
}

// POST new medicine
export async function POST(req) {
    try {
        const { medicineName, deadStock, status } = await req.json();

        if (!medicineName || deadStock === undefined) {
            return new Response(
                JSON.stringify({ error: "Missing required fields" }), { status: 400 }
            );
        }

        // Insert into DB
        const [result] = await pool.query(
            "INSERT INTO medicines (name, stock, dead_stock, active) VALUES (?, ?, ?, ?)", [
                medicineName,
                0, // default stock = 0
                deadStock,
                status === "Active" ? "Y" : "N",
            ]
        );

        return new Response(
            JSON.stringify({ message: "Medicine added successfully", id: result.insertId }), { status: 201 }
        );
    } catch (error) {
        console.error("Error inserting medicine:", error);
        return new Response(JSON.stringify({ error: "Database insert failed" }), {
            status: 500,
        });
    }
}