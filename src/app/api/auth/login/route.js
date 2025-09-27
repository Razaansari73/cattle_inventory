import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req) {
    try {
        const { email, password } = await req.json();

        const [user] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
        if (user.length === 0) {
            return NextResponse.json({ error: "Invalid email or password" }, { status: 400 });
        }

        const validPassword = await bcrypt.compare(password, user[0].password);
        if (!validPassword) {
            return NextResponse.json({ error: "Invalid email or password" }, { status: 400 });
        }

        return NextResponse.json({ message: "Login successful", user: user[0] });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}