import pool from "@/lib/db";

// UPDATE medicine
export async function PUT(req, { params }) {
    try {
        const { id } = params;
        const { medicineName, deadStock, status } = await req.json();

        if (!medicineName || deadStock === undefined) {
            return new Response(JSON.stringify({ error: "Missing required fields" }), { status: 400 });
        }

        await pool.query(
            "UPDATE medicines SET name = ?, dead_stock = ?, active = ? WHERE id = ?", [medicineName, deadStock, status === "Active" ? "Y" : "N", id]
        );

        return new Response(JSON.stringify({ message: "Medicine updated successfully" }), { status: 200 });
    } catch (error) {
        console.error("Error updating medicine:", error);
        return new Response(JSON.stringify({ error: "Database update failed" }), { status: 500 });
    }
}

// DELETE medicine
export async function DELETE(req, { params }) {
    try {
        const { id } = params;

        await pool.query("DELETE FROM medicines WHERE id = ?", [id]);

        return new Response(JSON.stringify({ message: "Medicine deleted successfully" }), { status: 200 });
    } catch (error) {
        console.error("Error deleting medicine:", error);
        return new Response(JSON.stringify({ error: "Database delete failed" }), { status: 500 });
    }
}