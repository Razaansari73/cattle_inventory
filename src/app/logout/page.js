"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function LogoutPage() {
  const [showModal, setShowModal] = useState(true);
  const router = useRouter();

  const handleLogout = () => {
    // TODO: Clear auth/session data
    console.log("User logged out");
    setShowModal(false);
    router.push("/login");
  };

  const handleCancel = () => {
    setShowModal(false);
    router.push("/dashboard"); // redirect back to dashboard
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl p-8 w-96 shadow-xl flex flex-col items-center"
          >
            <h2 className="text-2xl font-bold mb-4 text-center">Are you sure you want to logout?</h2>
            
            <div className="flex gap-4 mt-6">
              <button
                onClick={handleLogout}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Yes, Logout
              </button>
              <button
                onClick={handleCancel}
                className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
