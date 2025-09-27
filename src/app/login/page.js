"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function LampLogin() {
  const [showForm, setShowForm] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Both email and password are required!");
      return;
    }

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (res.status !== 200) toast.error(data.error || "Invalid credentials!");
    else {
      toast.success("Login successful!");
      setTimeout(() => router.push("/dashboard"), 1000);
    }
  };

  return (
    <div className="relative w-screen h-screen bg-gray-900 flex flex-col items-center justify-start overflow-hidden">
      
      {/* Lamp */}
      <motion.img
        src="https://cdn-icons-png.flaticon.com/512/169/169367.png"
        alt="Lamp"
        className="w-32 h-32 mt-20 cursor-pointer z-10"
        whileHover={{ scale: 1.1, rotate: [0, 5, -5, 0] }}
        onClick={() => setShowForm(true)}
      />

      {/* Light Beam */}
      <motion.div
        className={`absolute top-[120px] w-64 h-96 bg-yellow-400/20 rounded-full blur-3xl z-0 pointer-events-none origin-top ${
          showForm ? "opacity-100" : "opacity-0"
        }`}
        animate={{ scaleY: showForm ? 1 : 0.5, opacity: showForm ? 1 : 0 }}
        transition={{ duration: 0.8 }}
      />

      {/* Login Form */}
      {showForm && (
        <motion.form
          onSubmit={handleLogin}
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute top-[200px] bg-white/20 backdrop-blur-md border border-white/30 p-10 rounded-3xl shadow-xl w-96 flex flex-col gap-4 z-20"
        >
          <h2 className="text-3xl font-bold text-white mb-4 text-center drop-shadow-md">Login</h2>
          <input
            type="email"
            placeholder="Email"
            className="p-3 rounded-lg border border-white/50 bg-white/20 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="p-3 rounded-lg border border-white/50 bg-white/20 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="bg-white text-yellow-500 font-semibold py-3 rounded-lg hover:bg-white/90 transition">
            Login
          </button>
        </motion.form>
      )}
    </div>
  );
}
