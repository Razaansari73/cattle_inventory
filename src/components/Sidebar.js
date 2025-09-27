"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Users,
  Box,
  Package,
  ShoppingCart,
  LogOut,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [openInward, setOpenInward] = useState(false);
  const [openTransaction, setOpenTransaction] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const iconSize = 16; // common icon size
  const fontSize = "text-sm"; // common font size

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: <Home size={iconSize} /> },
    { name: "Users", path: "/users", icon: <Users size={iconSize} /> },
    { name: "Medicines", path: "/medicines", icon: <Box size={iconSize} /> },
    {
      name: "Inward Medicines",
      icon: <Package size={iconSize} />,
      children: [
        { name: "Inward Medicines", path: "/inward-medicines" },
        { name: "Manage Inward Medicines", path: "/inward-medicines/manage" },
      ],
    },
    {
      name: "Manage Transaction",
      icon: <ShoppingCart size={iconSize} />,
      children: [
        { name: "Create", path: "/transaction/create" },
        { name: "Edit", path: "/transaction/edit" },
        { name: "History", path: "/transaction/history" },
      ],
    },
    { name: "Logout", path: "/logout", icon: <LogOut size={iconSize} /> },
  ];

  const handleLogout = () => {
    setShowLogoutModal(false);
    router.push("/login");
  };

  const handleCancelLogout = () => setShowLogoutModal(false);

  return (
    <>
      <div className="w-64 bg-gray-900 text-white h-screen flex flex-col p-6">
        <h1 className="text-xl font-bold mb-8 text-center tracking-wide">
          Cattle Inventory
        </h1>

        <ul className="flex flex-col gap-2">
          {menuItems.map((item, index) => (
            <li key={index}>
              {item.children ? (
                <>
                  {/* Parent Menu */}
                  <button
                    onClick={() =>
                      item.name === "Inward Medicines"
                        ? setOpenInward(!openInward)
                        : setOpenTransaction(!openTransaction)
                    }
                    className={`w-full flex items-center justify-between px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors duration-300 font-medium ${fontSize}`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {item.icon}
                      {item.name}
                    </div>
                    {(item.name === "Inward Medicines"
                      ? openInward
                      : openTransaction) ? (
                      <ChevronUp size={iconSize} />
                    ) : (
                      <ChevronDown size={iconSize} />
                    )}
                  </button>

                  {/* Dropdown */}
                  <AnimatePresence>
                    {(item.name === "Inward Medicines" ? openInward : openTransaction) && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.2 }}
                        className="ml-6 mt-1 bg-gray-800 rounded-xl shadow-xl overflow-hidden border border-gray-700"
                      >
                        {item.children.map((sub, subIndex) => (
                          <div
                            key={subIndex}
                            onClick={() => router.push(sub.path)}
                            className={`px-5 py-2 cursor-pointer hover:bg-gray-700 transition-colors duration-200 ${fontSize} ${
                              pathname === sub.path ? "bg-gray-700" : ""
                            }`}
                          >
                            {sub.name}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : item.name === "Logout" ? (
                <button
                  onClick={() => setShowLogoutModal(true)}
                  className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors duration-300 ${fontSize}`}
                >
                  {item.icon}
                  {item.name}
                </button>
              ) : (
                <button
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors duration-300 ${fontSize} ${
                    pathname === item.path ? "bg-gray-800" : ""
                  }`}
                >
                  {item.icon}
                  {item.name}
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Logout Modal */}
      <AnimatePresence>
        {showLogoutModal && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black bg-opacity-50"></div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ duration: 0.3 }}
              className="relative bg-gray-900 text-white rounded-2xl p-8 w-96 shadow-2xl flex flex-col items-center"
            >
              <h2 className="text-xl font-bold mb-4 text-center">
                Are you sure you want to logout?
              </h2>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={handleLogout}
                  className="bg-blue-600 hover:bg-blue-700 transition text-white px-6 py-2 rounded-lg shadow-lg"
                >
                  Yes, Logout
                </button>
                <button
                  onClick={handleCancelLogout}
                  className="bg-red-600 hover:bg-red-700 transition text-white px-6 py-2 rounded-lg shadow-lg"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
