"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    firstname: "",
    lastname: "",
    phone: "",
    gender: "1",
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    for (const key in formData) {
      if (!formData[key]) {
        toast.error(`Please enter ${key}`);
        return;
      }
    }

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    const data = await res.json();
    if (res.status !== 201) {
      toast.error(data.error || "Something went wrong!");
    } else {
      toast.success("Registered successfully!");
      setTimeout(() => router.push("/login"), 1000);
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden flex items-center justify-center bg-gradient-to-r from-pink-500 to-orange-500">
      {/* Animated background circles */}
      <motion.div
        className="absolute w-96 h-96 bg-pink-400 rounded-full opacity-30"
        animate={{ x: [-100, 100, -100], y: [-50, 50, -50] }}
        transition={{ duration: 20, repeat: Infinity, repeatType: "mirror" }}
      />
      <motion.div
        className="absolute w-72 h-72 bg-orange-400 rounded-full opacity-30"
        animate={{ x: [50, -50, 50], y: [100, -100, 100] }}
        transition={{ duration: 25, repeat: Infinity, repeatType: "mirror" }}
      />

      {/* Register Form */}
      <motion.form
        onSubmit={handleRegister}
        className="relative bg-white/20 backdrop-blur-md border border-white/30 p-10 rounded-3xl shadow-xl w-96 flex flex-col gap-4"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2 className="text-3xl font-bold text-white mb-4 text-center drop-shadow-md">Register</h2>

        <input name="username" placeholder="Username" className="p-3 rounded-lg border border-white/50 bg-white/20 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50" onChange={handleChange} />
        <input name="email" type="email" placeholder="Email" className="p-3 rounded-lg border border-white/50 bg-white/20 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50" onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" className="p-3 rounded-lg border border-white/50 bg-white/20 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50" onChange={handleChange} />
        <input name="firstname" placeholder="First Name" className="p-3 rounded-lg border border-white/50 bg-white/20 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50" onChange={handleChange} />
        <input name="lastname" placeholder="Last Name" className="p-3 rounded-lg border border-white/50 bg-white/20 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50" onChange={handleChange} />
        <input name="phone" placeholder="Phone" className="p-3 rounded-lg border border-white/50 bg-white/20 text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50" onChange={handleChange} />

        <select name="gender" className="p-3 rounded-lg border border-white/50 bg-white/20 text-black focus:outline-none focus:ring-2 focus:ring-white/50" onChange={handleChange}>
          <option value="1">Male</option>
          <option value="2">Female</option>
        </select>

        <button className="bg-white text-pink-600 font-semibold py-3 rounded-lg hover:bg-white/90 transition">
          Register
        </button>
      </motion.form>
    </div>
  );
}
