"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function EditOutwardPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const outwardId = searchParams.get("id");

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [form, setForm] = useState({
    manager_id: "",
    medicine_id: "",
    quantity: "",
    date: "",
  });

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const [usersRes, medsRes, allOutRes] = await Promise.all([
          fetch("/api/users").then((r) => r.json()),
          fetch("/api/medicines").then((r) => r.json()),
          fetch("/api/outward-medicines").then((r) => r.json()),
        ]);

        const usersArr = Array.isArray(usersRes) ? usersRes : (usersRes.rows || []);
        const medsArr = Array.isArray(medsRes) ? medsRes : (medsRes.rows || []);
        setUsers(usersArr);
        setMedicines(medsArr);

        const allOut = Array.isArray(allOutRes) ? allOutRes : (allOutRes.rows || []);
        const rec = allOut.find((r) => `${r.id}` === `${outwardId}`);
        if (rec) {
          setForm({
            manager_id: rec.vendor_id ?? rec.user_id ?? rec.manager_id ?? "",
            medicine_id: rec.medicine_id ?? rec.med_id ?? "",
            quantity: rec.quantity ?? "",
            date: rec.created_at ? rec.created_at.split("T")[0] : (rec.date ? rec.date.split("T")[0] : ""),
          });
        } else {
          // not found - still allow editing blank
          console.warn("Outward record not found for id:", outwardId);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, [outwardId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!outwardId) {
      alert("No record id provided.");
      return;
    }
    try {
      const res = await fetch("/api/outward-medicines", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: outwardId,
          vendor_id: form.manager_id,
          medicine_id: form.medicine_id,
          quantity: Number(form.quantity),
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Update failed");
      }

      // redirect back to history (cache-bust)
      router.push(`/transaction/history?ts=${Date.now()}`);
    } catch (err) {
      console.error(err);
      alert("Update failed. Check console for details.");
    }
  };

  return (
    <div className="flex justify-center items-start min-h-screen bg-gray-50 py-12">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-6 text-center">Edit Outward Transaction</h2>

        {loading ? (
          <div className="text-center py-8">Loading…</div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Manager</label>
              <select
                name="manager_id"
                value={form.manager_id}
                onChange={handleChange}
                required
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select manager</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.username ?? u.name ?? `User #${u.id}`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Medicine</label>
              <select
                name="medicine_id"
                value={form.medicine_id}
                onChange={handleChange}
                required
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select medicine</option>
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name ?? m.title ?? `Medicine #${m.id}`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Quantity</label>
              <input
                type="number"
                name="quantity"
                min="0"
                value={form.quantity}
                onChange={handleChange}
                required
                className="w-full border px-3 py-2 rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Date</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />
            </div>

            <div className="flex justify-end gap-3 mt-2">
              <button type="button" onClick={() => router.back()} className="px-4 py-2 border rounded">
                Cancel
              </button>
              <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                Update Outward
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
