"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function OutwardCreatePage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [sections, setSections] = useState([{ medId: "", quantity: "" }]);
  const [selectedUser, setSelectedUser] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Load users
    fetch("/api/users")
      .then((r) => r.json())
      .then((d) => setUsers(Array.isArray(d) ? d : d.rows || []))
      .catch(console.error);

    // Load medicines
    fetch("/api/medicines")
      .then((r) => r.json())
      .then((d) => {
        const meds = Array.isArray(d) ? d : d.rows || [];
        setMedicines(meds);
        console.log("Medicines loaded:", meds); // check property names
      })
      .catch(console.error);
  }, []);

  const addSection = () => setSections([...sections, { medId: "", quantity: "" }]);
  const removeSection = (index) => setSections(sections.filter((_, i) => i !== index));

  const handleSectionChange = (index, field, value) => {
    const copy = [...sections];
    copy[index][field] = value;
    setSections(copy);
  };

  const handleOutward = async () => {
    if (!selectedUser) {
      alert("Please select a manager.");
      return;
    }
    const validSections = sections.filter((s) => s.medId && s.quantity && Number(s.quantity) > 0);
    if (validSections.length === 0) {
      alert("Please add at least one medicine with quantity.");
      return;
    }

    setSaving(true);
    try {
      for (const sec of validSections) {
        const res = await fetch("/api/outward-medicines", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vendor_id: selectedUser,
            medicine_id: sec.medId,
            quantity: Number(sec.quantity),
          }),
        });
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`Server error: ${text}`);
        }
      }
      router.push(`/transaction/history?ts=${Date.now()}`);
    } catch (err) {
      console.error(err);
      alert("Failed to save outward medicines. See console for details.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Outward Medicines</h1>

      <div className="mb-4">
        <label className="block mb-1 font-medium">Manager</label>
        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
          className="w-full border px-3 py-2 rounded"
        >
          <option value="">Select a manager</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.username ?? u.name ?? `User #${u.id}`}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {sections.map((sec, idx) => (
          <div key={idx} className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="block mb-1 font-medium">Medicine</label>
              <select
                value={sec.medId}
                onChange={(e) => handleSectionChange(idx, "medId", e.target.value)}
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select a medicine</option>
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {/* Fix: Use correct property from DB */}
                    {m.medicineName ?? m.name ?? `Medicine #${m.id}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-36">
              <label className="block mb-1 font-medium">Quantity</label>
              <input
                type="number"
                min="0"
                className="w-full border px-3 py-2 rounded"
                value={sec.quantity}
                onChange={(e) => handleSectionChange(idx, "quantity", e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={addSection}
                className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => removeSection(idx)}
                disabled={sections.length === 1}
                className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 disabled:opacity-50"
              >
                -
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-4 mt-6">
        <button
          onClick={handleOutward}
          disabled={saving}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Outward Medicines"}
        </button>
        <button onClick={() => router.back()} className="bg-gray-500 text-white px-6 py-2 rounded">
          Back
        </button>
      </div>
    </div>
  );
}
