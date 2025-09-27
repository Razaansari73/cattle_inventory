"use client";

import { useEffect, useState } from "react";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";

export default function ManageInwardMedicines() {
  const [inwardData, setInwardData] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editModal, setEditModal] = useState(null);
  const entriesPerPage = 5;

  const getToday = () => new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetch("/api/inward-medicines")
      .then((res) => res.json())
      .then((data) => {
        // Map data with safe defaults
        const updated = data.map((item, index) => ({
          id: item.id ?? index,
          vendor_name: item.vendor_name ?? "",
          medicine_name: item.medicine_name ?? "",
          quantity: item.quantity ?? 0,
          date: item.date || getToday(),
        }));
        setInwardData(updated);
      })
      .catch((err) => console.error(err));
  }, []);

  const filteredData = inwardData.filter(
    (item) =>
      (item.vendor_name ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (item.medicine_name ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredData.length / entriesPerPage);
  const currentData = filteredData.slice(
    (currentPage - 1) * entriesPerPage,
    currentPage * entriesPerPage
  );

  // Export Functions
  const handleCopy = () => {
    const text = filteredData
      .map(
        (item, i) =>
          `${i + 1}\t${item.vendor_name}\t${item.medicine_name}\t${item.quantity}\t${item.date}`
      )
      .join("\n");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      alert("Copied to clipboard!");
    }
  };

  const handleCSV = () => {
    const csv = [
      ["Sr.No", "Vendor Name", "Medicine Name", "Quantity", "Date"],
      ...filteredData.map((item, i) => [
        i + 1,
        item.vendor_name,
        item.medicine_name,
        item.quantity,
        item.date,
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "inward_medicines.csv");
  };

  const handleExcel = () => {
    const ws = XLSX.utils.json_to_sheet(
      filteredData.map((item, i) => ({
        "Sr.No": i + 1,
        "Vendor Name": item.vendor_name,
        "Medicine Name": item.medicine_name,
        Quantity: item.quantity,
        Date: item.date,
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inward Medicines");
    XLSX.writeFile(wb, "inward_medicines.xlsx");
  };

  const handlePrint = () => {
    if (typeof window === "undefined") return;
    const printWindow = window.open("", "", "height=600,width=800");
    printWindow.document.write("<html><head><title>Inward Medicines</title></head><body>");
    printWindow.document.write("<pre>" + JSON.stringify(filteredData, null, 2) + "</pre>");
    printWindow.document.write("</body></html>");
    printWindow.print();
  };

  const openEditModal = (item) => setEditModal({ ...item });
  const closeEditModal = () => setEditModal(null);

  return (
    <div className="p-8">
      <div className="flex justify-between mb-4">
        <div className="flex gap-2">
          <button onClick={handleCopy} className="bg-gray-500 text-white px-3 py-1 rounded">
            Copy
          </button>
          <button onClick={handleCSV} className="bg-green-500 text-white px-3 py-1 rounded">
            CSV
          </button>
          <button onClick={handleExcel} className="bg-blue-500 text-white px-3 py-1 rounded">
            Excel
          </button>
          <button onClick={handlePrint} className="bg-orange-500 text-white px-3 py-1 rounded">
            Print
          </button>
        </div>
        <input
          type="text"
          placeholder="Search..."
          className="border px-3 py-1 rounded"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <table className="min-w-full border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="border px-4 py-2">Sr.No</th>
            <th className="border px-4 py-2">Vendor Name</th>
            <th className="border px-4 py-2">Medicine Name</th>
            <th className="border px-4 py-2">Quantity</th>
            <th className="border px-4 py-2">Date</th>
          </tr>
        </thead>
        <tbody>
          {currentData.map((item, i) => (
            <tr key={item.id ?? i}>
              <td className="border px-4 py-2">{(currentPage - 1) * entriesPerPage + i + 1}</td>
              <td className="border px-4 py-2">{item.vendor_name ?? ""}</td>
              <td className="border px-4 py-2">{item.medicine_name ?? ""}</td>
              <td className="border px-4 py-2">{item.quantity ?? 0}</td>
              <td className="border px-4 py-2">{item.date ?? getToday()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-between mt-4">
        <div>
          Showing {(currentPage - 1) * entriesPerPage + 1} to{" "}
          {Math.min(currentPage * entriesPerPage, filteredData.length)} of {filteredData.length} entries
        </div>
        <div className="flex gap-2">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-2 py-1 border rounded">{currentPage}</span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {editModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h2 className="text-xl font-bold mb-4">Edit Inward Medicine</h2>
            <label className="block mb-2">Vendor Name</label>
            <input
              type="text"
              value={editModal.vendor_name ?? ""}
              onChange={(e) => setEditModal({ ...editModal, vendor_name: e.target.value })}
              className="border px-2 py-1 mb-2 w-full"
            />
            <label className="block mb-2">Medicine Name</label>
            <input
              type="text"
              value={editModal.medicine_name ?? ""}
              onChange={(e) => setEditModal({ ...editModal, medicine_name: e.target.value })}
              className="border px-2 py-1 mb-2 w-full"
            />
            <label className="block mb-2">Quantity</label>
            <input
              type="number"
              value={editModal.quantity ?? 0}
              onChange={(e) => setEditModal({ ...editModal, quantity: e.target.value })}
              className="border px-2 py-1 mb-4 w-full"
            />
            <label className="block mb-2">Date</label>
            <input
              type="date"
              value={editModal.date ?? getToday()}
              onChange={(e) => setEditModal({ ...editModal, date: e.target.value })}
              className="border px-2 py-1 mb-4 w-full"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setInwardData((prev) =>
                    prev.map((item) =>
                      item.id === editModal.id ? { ...editModal } : item
                    )
                  );
                  setEditModal(null);
                }}
                className="bg-green-500 text-white px-3 py-1 rounded"
              >
                Save
              </button>
              <button onClick={() => setEditModal(null)} className="bg-red-500 text-white px-3 py-1 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
