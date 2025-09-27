"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function InwardMedicinesPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [sections, setSections] = useState([{ medId: "", quantity: "" }]);
  const [selectedUser, setSelectedUser] = useState("");

  useEffect(() => {
    // Fetch vendors
    fetch("/api/users")
      .then((res) => res.json())
      .then((data) => setUsers(data))
      .catch((err) => console.error(err));

    // Fetch medicines
    fetch("/api/medicines")
      .then((res) => res.json())
      .then((data) => setMedicines(data))
      .catch((err) => console.error(err));
  }, []);

  const addSection = () => setSections([...sections, { medId: "", quantity: "" }]);
  const removeSection = (index) => setSections(sections.filter((_, i) => i !== index));
  const handleSectionChange = (index, field, value) => {
    const newSections = [...sections];
    newSections[index][field] = value;
    setSections(newSections);
  };

  const handleInward = async () => {
    if (!selectedUser) return alert("Please select a vendor.");
    for (let i = 0; i < sections.length; i++) {
      if (!sections[i].medId || !sections[i].quantity) {
        return alert("Please fill all medicine and quantity fields.");
      }
    }

    try {
      for (const section of sections) {
        await fetch("/api/inward-medicines", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vendor_id: selectedUser,
            medicine_id: section.medId,
            quantity: section.quantity,
            status: "active",
          }),
        });
      }
      alert("Inward medicines saved successfully!");
      router.push("/inward-medicines/manage");
    } catch (err) {
      console.error(err);
      alert("Failed to save inward medicines.");
    }
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">Inward Medicines</h1>

      <div className="space-y-4 max-w-md">
        {/* Vendor Dropdown */}
        <div>
          <label className="block mb-1 font-semibold">Vendor Name</label>
          <select
            className="w-full border px-3 py-2 rounded"
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
          >
            <option value="">Select a vendor</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.username}
              </option>
            ))}
          </select>
        </div>

        {/* Medicine Sections */}
        {sections.map((section, index) => (
          <div key={index} className="flex items-center gap-3 mb-2">
            <div className="flex-1">
              <label className="block mb-1 font-semibold">Medicine</label>
              <select
                className="w-full border px-3 py-2 rounded"
                value={section.medId}
                onChange={(e) => handleSectionChange(index, "medId", e.target.value)}
              >
                <option value="">Select a medicine</option>
                {medicines.map((med) => (
                  <option key={med.id} value={med.id}>
                    {med.medicineName} {/* <-- Updated correctly */}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-32">
              <label className="block mb-1 font-semibold">Quantity</label>
              <input
                type="number"
                className="w-full border px-3 py-2 rounded"
                value={section.quantity}
                onChange={(e) => handleSectionChange(index, "quantity", e.target.value)}
              />
            </div>

            <div className="flex gap-2 mt-5">
              <button
                type="button"
                className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                onClick={addSection}
              >
                +
              </button>
              <button
                type="button"
                className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                onClick={() => removeSection(index)}
                disabled={sections.length === 1}
              >
                -
              </button>
            </div>
          </div>
        ))}

        {/* Bottom Buttons */}
        <div className="flex gap-4 mt-6">
          <button
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            onClick={handleInward}
          >
            Inward Medicines
          </button>
          <button
            className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
            onClick={() => router.back()}
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
}
