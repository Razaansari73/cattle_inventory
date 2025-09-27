"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function HistoryPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const searchParams = useSearchParams();
  const router = useRouter();

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");

  // Watch timestamp query param so that redirects with ts cause refresh
  const ts = searchParams.get("ts") ?? "";

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const url = `/api/outward-medicines${ts ? `?ts=${ts}` : ""}`;
        const res = await fetch(url);
        const data = await res.json();
        const arr = Array.isArray(data) ? data : (data.rows || []);
        // normalize shape
        const normalized = arr.map((r) => ({
          id: r.id,
          manager: r.manager ?? r.vendor_name ?? r.username ?? r.user_name ?? (r.vendor_id ? `User #${r.vendor_id}` : "Unknown"),
          medicine: r.medicine ?? r.medicine_name ?? r.name ?? (r.medicine_id ? `Medicine #${r.medicine_id}` : "Unknown"),
          quantity: r.quantity ?? 0,
          created_at: r.created_at ?? r.createdAt ?? r.date ?? null,
          updated_at: r.updated_at ?? r.updatedAt ?? null,
          raw: r,
        }));
        setRecords(normalized);
      } catch (err) {
        console.error("Failed loading outward records:", err);
        setRecords([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [ts]);

  // search + pagination
  const filtered = useMemo(() => {
    const qLower = q.trim().toLowerCase();
    if (!qLower) return records;
    return records.filter(
      (r) =>
        (r.manager || "").toString().toLowerCase().includes(qLower) ||
        (r.medicine || "").toString().toLowerCase().includes(qLower)
    );
  }, [q, records]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageData = filtered.slice((page - 1) * perPage, page * perPage);

  useEffect(() => {
    // when perPage or filtered set changes, clamp page
    if (page > totalPages) setPage(1);
  }, [perPage, totalPages, page]);

  const goToEdit = (id) => {
    router.push(`/transaction/edit?id=${id}`);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Outward Medicines</h1>

        <div className="flex items-center gap-3">
          <input
            placeholder="Search manager or medicine..."
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            className="border px-3 py-2 rounded w-80"
          />
        </div>
      </div>

      <div className="flex justify-between items-center mb-3">
        <div>
          Show{" "}
          <select
            value={perPage}
            onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
            className="border px-2 py-1 rounded"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>{" "}
          entries
        </div>

        <div className="text-sm text-gray-600">
          Showing {(page - 1) * perPage + 1} to {Math.min(page * perPage, filtered.length)} of {filtered.length} entries
        </div>
      </div>

      <div className="overflow-x-auto bg-white border rounded">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-3 py-2 border">Sr. No</th>
              <th className="px-3 py-2 border">Manager</th>
              <th className="px-3 py-2 border">Medicine</th>
              <th className="px-3 py-2 border">Quantity Given</th>
              <th className="px-3 py-2 border">Created</th>
              <th className="px-3 py-2 border">Last Update</th>
              <th className="px-3 py-2 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="p-6 text-center">Loading…</td></tr>
            ) : pageData.length === 0 ? (
              <tr><td colSpan={7} className="p-6 text-center">No records found</td></tr>
            ) : (
              pageData.map((rec, idx) => (
                <tr key={rec.id}>
                  <td className="px-3 py-2 border text-center">{(page - 1) * perPage + idx + 1}</td>
                  <td className="px-3 py-2 border">{rec.manager}</td>
                  <td className="px-3 py-2 border">{rec.medicine}</td>
                  <td className="px-3 py-2 border text-center">{rec.quantity}</td>
                  <td className="px-3 py-2 border">{rec.created_at ? new Date(rec.created_at).toLocaleString() : "-"}</td>
                  <td className="px-3 py-2 border">{rec.updated_at ? new Date(rec.updated_at).toLocaleString() : "-"}</td>
                  <td className="px-3 py-2 border">
                    <div className="flex gap-2">
                      <button onClick={() => setSelectedRecord(rec)} className="px-3 py-1 bg-blue-600 text-white rounded">View Details</button>
                      <button onClick={() => goToEdit(rec.id)} className="px-3 py-1 bg-indigo-600 text-white rounded">Edit</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* pagination */}
      <div className="flex justify-between items-center mt-4">
        <div />
        <div className="flex items-center gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 border rounded disabled:opacity-50">Previous</button>
          <div className="px-3 py-1 border rounded">{page} / {totalPages}</div>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1 border rounded disabled:opacity-50">Next</button>
        </div>
      </div>

      {/* details modal */}
      {selectedRecord && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-xl">
            <h3 className="text-xl font-bold mb-3">Outward Medicines Details</h3>
            <p><strong>Manager Name:</strong> {selectedRecord.manager}</p>
            <p><strong>Outward Date:</strong> {selectedRecord.created_at ? new Date(selectedRecord.created_at).toLocaleString() : "-"}</p>

            <div className="mt-4">
              <table className="w-full text-sm border-collapse border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border">Medicine Name</th>
                    <th className="p-2 border">Quantity Given</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border">{selectedRecord.medicine}</td>
                    <td className="p-2 border text-center">{selectedRecord.quantity}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex justify-end">
              <button onClick={() => setSelectedRecord(null)} className="px-4 py-2 bg-gray-500 text-white rounded">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
