"use client";

import { useEffect, useState } from "react";
import { FaCopy, FaFileCsv, FaFileExcel, FaPrint, FaEdit, FaTrash } from "react-icons/fa";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState([]);
  const [filteredMeds, setFilteredMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingMed, setEditingMed] = useState(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deleteMed, setDeleteMed] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const medsPerPage = 10;
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const res = await fetch("/api/medicines");
      const data = await res.json();

      // DEBUG: Check your API response
      console.log("API Response:", data);

      // Map API keys to consistent structure
      const mappedData = data.map((med) => ({
        id: med.id,
        name: med.name || med.medicine_name || med.medicineName || "Unnamed Medicine",
        dead_stock: med.dead_stock ?? med.deadStock ?? 0,
        status: med.status || "Active",
      }));

      setMedicines(mappedData);
      setFilteredMeds(mappedData);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching medicines:", err);
      setLoading(false);
    }
  };

  // Copy Table
  const handleCopy = () => {
    if (filteredMeds.length > 5000) {
      alert("Too many rows to copy! Please export as CSV/Excel instead.");
      return;
    }
    const el = document.getElementById("meds-table");
    const range = document.createRange();
    range.selectNode(el);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    document.execCommand("copy");
    window.getSelection().removeAllRanges();
    alert("Table copied to clipboard!");
  };

  // CSV Export
  const handleCSV = () => {
    if (!filteredMeds.length) return;
    const csvData = filteredMeds.map(({ id, name, dead_stock, status }) => ({
      SrNo: id,
      "Medicine Name": name,
      "Dead Stock": dead_stock,
      Status: status,
    }));
    const csvContent = [Object.keys(csvData[0]).join(","), ...csvData.map((row) => Object.values(row).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `medicines.csv`);
  };

  // Excel Export
  const handleExcel = () => {
    if (!filteredMeds.length) return;
    const ws = XLSX.utils.json_to_sheet(
      filteredMeds.map(({ id, name, dead_stock, status }) => ({
        SrNo: id,
        "Medicine Name": name,
        "Dead Stock": dead_stock,
        Status: status,
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Medicines");
    XLSX.writeFile(wb, `medicines.xlsx`);
  };

  // Print
  const handlePrint = () => {
    if (filteredMeds.length > 5000) {
      alert("Too many rows to print! Please export as CSV/Excel instead.");
      return;
    }
    const printContent = document.getElementById("meds-table").outerHTML;
    const w = window.open();
    w.document.write(printContent);
    w.document.close();
    w.print();
  };

  // Search
  const handleSearch = (term) => {
    setSearchTerm(term);
    const filtered = medicines.filter(
      (med) =>
        med.name.toLowerCase().includes(term.toLowerCase()) ||
        (med.status || "").toLowerCase().includes(term.toLowerCase())
    );
    setFilteredMeds(filtered);
    setCurrentPage(1);
  };

  // Pagination
  const indexOfLast = currentPage * medsPerPage;
  const indexOfFirst = indexOfLast - medsPerPage;
  const currentMeds = filteredMeds.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredMeds.length / medsPerPage);

  // Edit Modal
  const handleEdit = (med) => {
    setEditingMed({
      ...med,
      name: med.name || "",
      dead_stock: med.dead_stock || 0,
      status: med.status || "Active",
    });
  };

  const saveEdit = () => {
    setMedicines((prev) => prev.map((m) => (m.id === editingMed.id ? editingMed : m)));
    setFilteredMeds((prev) => prev.map((m) => (m.id === editingMed.id ? editingMed : m)));
    setEditingMed(null);
  };

  // Delete Modal
  const handleDelete = (med) => {
    setDeleteMed(med);
    setShowDelete(true);
  };

  const confirmDelete = () => {
    setMedicines((prev) => prev.filter((m) => m.id !== deleteMed.id));
    setFilteredMeds((prev) => prev.filter((m) => m.id !== deleteMed.id));
    setShowDelete(false);
  };

  if (loading) return <p className="p-6">Loading medicines...</p>;

  return (
    <div className="p-6">
      {/* Top Buttons + Search */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          <button onClick={handleCopy} className="flex items-center gap-1 px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded"><FaCopy /> Copy</button>
          <button onClick={handleCSV} className="flex items-center gap-1 px-3 py-2 bg-green-200 hover:bg-green-300 rounded"><FaFileCsv /> CSV</button>
          <button onClick={handleExcel} className="flex items-center gap-1 px-3 py-2 bg-blue-200 hover:bg-blue-300 rounded"><FaFileExcel /> Excel</button>
          <button onClick={handlePrint} className="flex items-center gap-1 px-3 py-2 bg-orange-200 hover:bg-orange-300 rounded"><FaPrint /> Print</button>
        </div>
        <div>
          <input type="text" placeholder="Search medicines..." value={searchTerm} onChange={(e) => handleSearch(e.target.value)} className="border px-2 py-1 rounded w-60"/>
        </div>
      </div>

      {/* Medicines Table */}
      <table id="meds-table" className="min-w-full bg-white border border-gray-200">
        <thead className="bg-gray-100">
          <tr className="text-center">
            <th className="py-2 px-4 border-b">Sr.No</th>
            <th className="py-2 px-4 border-b">Medicine Name</th>
            <th className="py-2 px-4 border-b">Dead Stock</th>
            <th className="py-2 px-4 border-b">Status</th>
            <th className="py-2 px-4 border-b">Action</th>
          </tr>
        </thead>
        <tbody>
          {currentMeds.map((med, index) => (
            <tr key={med.id} className="text-center">
              <td className="py-2 px-4 border-b">{indexOfFirst + index + 1}</td>
              <td className="py-2 px-4 border-b">{med.name}</td>
              <td className="py-2 px-4 border-b">{med.dead_stock}</td>
              <td className={`py-2 px-4 border-b font-bold ${med.status === "Active" ? "text-green-600" : "text-orange-600"}`}>
                {med.status}
              </td>
              <td className="py-2 px-4 border-b flex justify-center gap-2">
                <button onClick={() => handleEdit(med)} className="px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"><FaEdit /></button>
                <button onClick={() => handleDelete(med)} className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"><FaTrash /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4">
        <div>Showing {indexOfFirst + 1} to {Math.min(indexOfLast, filteredMeds.length)} of {filteredMeds.length} entries</div>
        <div className="flex gap-2">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)} className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50">Previous</button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i} onClick={() => setCurrentPage(i + 1)} className={`px-3 py-1 rounded ${currentPage === i + 1 ? "bg-blue-500 text-white" : "bg-gray-200"}`}>{i + 1}</button>
          ))}
          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)} className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50">Next</button>
        </div>
      </div>

      {/* Edit Modal */}
      {editingMed && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow w-96">
            <h2 className="text-xl font-bold mb-4">Edit Medicine</h2>
            <div className="flex flex-col gap-2">
              <label>Medicine Name</label>
              <input type="text" className="border px-2 py-1 rounded" value={editingMed.name} onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })}/>
              <label>Dead Stock</label>
              <input type="number" className="border px-2 py-1 rounded" value={editingMed.dead_stock} onChange={(e) => setEditingMed({ ...editingMed, dead_stock: e.target.value })}/>
              <label>Status</label>
              <select className="border px-2 py-1 rounded" value={editingMed.status} onChange={(e) => setEditingMed({ ...editingMed, status: e.target.value })}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => setEditingMed(null)} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
                <button onClick={saveEdit} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Save</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow w-96">
            <h2 className="text-xl font-bold mb-4">Remove Medicine</h2>
            <p>Are you sure you want to delete this medicine?</p>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowDelete(false)} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Close</button>
              <button onClick={confirmDelete} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
