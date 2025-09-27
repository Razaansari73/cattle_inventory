"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Home } from "lucide-react";

export default function Topbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [showUserModal, setShowUserModal] = useState(false);
  const [showMedicineModal, setShowMedicineModal] = useState(false);

  const [userData, setUserData] = useState({
    username: "",
    userType: "User",
    status: "Active",
  });

  const [medicineData, setMedicineData] = useState({
    medicineName: "",
    deadStock: "",
    status: "Active",
  });

  // ✅ Page Title
  const getTitle = () => {
    if (pathname.startsWith("/users")) return "Manage Users";
    if (pathname.startsWith("/medicines")) return "Manage Medicines";
    if (pathname === "/inward-medicines") return "Inward Medicines";
    if (pathname.startsWith("/inward-medicines/manage"))
      return "Manage Inward Medicines";
    if (pathname.startsWith("/transaction")) return "Transactions";
    if (pathname.startsWith("/dashboard")) return "Dashboard";
    return "Dashboard";
  };

  // ✅ Input Change Handlers
  const handleUserChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const handleMedicineChange = (e) => {
    const { name, value } = e.target;
    setMedicineData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Save User API Call
  const handleSaveUser = async () => {
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      if (res.ok) {
        alert("User added successfully!");
        setShowUserModal(false);
        setUserData({ username: "", userType: "User", status: "Active" });
        router.refresh();
      } else {
        alert("Failed to save user");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  // ✅ Save Medicine API Call
  const handleSaveMedicine = async () => {
    if (!medicineData.medicineName || !medicineData.deadStock) {
      alert("Form incomplete! Please fill all required fields.");
      return;
    }

    try {
      const res = await fetch("/api/medicines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(medicineData),
      });

      const result = await res.json();

      if (res.ok) {
        alert(result.message || "Medicine added successfully!");
        setShowMedicineModal(false);
        setMedicineData({ medicineName: "", deadStock: "", status: "Active" });
        router.refresh(); // ✅ reload medicines page
      } else {
        alert(result.error || "Failed to save medicine");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  return (
    <>
      {/* Topbar container */}
      <div className="w-full bg-gray-200 shadow p-4 flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <h1 className="text-lg font-semibold">{getTitle()}</h1>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Home
              size={18}
              className="cursor-pointer text-blue-600"
              onClick={() => router.push("/dashboard")}
            />
            <span>/ {getTitle()}</span>
          </div>
        </div>

        {/* Buttons */}
        {pathname.startsWith("/users") && (
          <button
            onClick={() => setShowUserModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 w-fit"
          >
            Add User
          </button>
        )}

        {pathname.startsWith("/medicines") && (
          <button
            onClick={() => setShowMedicineModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700 w-fit"
          >
            Add Medicine
          </button>
        )}
      </div>

      {/* ✅ Add User Modal */}
      <AnimatePresence>
        {showUserModal && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black bg-opacity-50"
              onClick={() => setShowUserModal(false)}
            ></div>
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className="relative bg-white rounded-lg shadow-lg p-6 w-96 z-10"
            >
              <h2 className="text-xl font-bold mb-4">Add User</h2>
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium">Username</label>
                  <input
                    type="text"
                    name="username"
                    value={userData.username}
                    onChange={handleUserChange}
                    className="w-full border rounded px-3 py-2 mt-1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium">User Type</label>
                  <select
                    name="userType"
                    value={userData.userType}
                    onChange={handleUserChange}
                    className="w-full border rounded px-3 py-2 mt-1"
                  >
                    <option>User</option>
                    <option>Vendor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium">Status</label>
                  <select
                    name="status"
                    value={userData.status}
                    onChange={handleUserChange}
                    className="w-full border rounded px-3 py-2 mt-1"
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowUserModal(false)}
                  className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveUser}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ✅ Add Medicine Modal */}
      <AnimatePresence>
        {showMedicineModal && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black bg-opacity-50"
              onClick={() => setShowMedicineModal(false)}
            ></div>
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className="relative bg-white rounded-lg shadow-lg p-6 w-96 z-10"
            >
              <h2 className="text-xl font-bold mb-4">Add Medicine</h2>
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium">Medicine Name *</label>
                  <input
                    type="text"
                    name="medicineName"
                    value={medicineData.medicineName}
                    onChange={handleMedicineChange}
                    className="w-full border rounded px-3 py-2 mt-1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium">Dead Stock *</label>
                  <input
                    type="number"
                    name="deadStock"
                    value={medicineData.deadStock}
                    onChange={handleMedicineChange}
                    className="w-full border rounded px-3 py-2 mt-1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium">Status</label>
                  <select
                    name="status"
                    value={medicineData.status}
                    onChange={handleMedicineChange}
                    className="w-full border rounded px-3 py-2 mt-1"
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowMedicineModal(false)}
                  className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveMedicine}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Add Medicine
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
