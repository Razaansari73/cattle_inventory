import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req) {
    try {
        const { username, email, password, firstname, lastname, phone, gender } = await req.json();

        if (!username || !email || !password || !firstname || !lastname || !phone || !gender) {
            return NextResponse.json({ error: "All fields are required" }, { status: 400 });
        }

        // check existing user
        const [user] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
        if (user.length > 0) {
            return NextResponse.json({ error: "User already exists" }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // insert into users table
        await db.query(
            "INSERT INTO users (username, email, password, firstname, lastname, phone, gender, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [username, email, hashedPassword, firstname, lastname, phone, gender, "staff"]
        );

        return NextResponse.json({ message: "User registered successfully" }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}