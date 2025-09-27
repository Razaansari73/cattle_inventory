"use client";

import { useEffect, useState } from "react";
import { FaCopy, FaFileCsv, FaFileExcel, FaPrint, FaEdit, FaTrash } from "react-icons/fa";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingUser, setEditingUser] = useState(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deleteUser, setDeleteUser] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;
  const [searchTerm, setSearchTerm] = useState("");

  // Load Users
  useEffect(() => {
    fetch("/api/users")
      .then(res => res.json())
      .then(data => {
        setUsers(data);
        setFilteredUsers(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // Table Utilities
  const handleCopy = () => {
    const el = document.getElementById("users-table");
    const range = document.createRange();
    range.selectNode(el);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    document.execCommand("copy");
    window.getSelection().removeAllRanges();
    alert("Table copied to clipboard!");
  };

  const handleCSV = () => {
    if (!filteredUsers.length) return;
    const csvData = filteredUsers.map(({ id, username, status, role }) => ({
      SrNo: id,
      "User Name": username,
      Status: status,
      "User Type": role
    }));
    const csvContent = [Object.keys(csvData[0]).join(","), ...csvData.map(r => Object.values(r).join(","))].join("\n");
    saveAs(new Blob([csvContent], { type: "text/csv;charset=utf-8;" }), "users.csv");
  };

  const handleExcel = () => {
    if (!filteredUsers.length) return;
    const ws = XLSX.utils.json_to_sheet(filteredUsers.map(({ id, username, status, role }) => ({
      SrNo: id,
      "User Name": username,
      Status: status,
      "User Type": role
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Users");
    XLSX.writeFile(wb, "users.xlsx");
  };

  const handlePrint = () => {
    const printContent = document.getElementById("users-table").outerHTML;
    const w = window.open();
    w.document.write(printContent);
    w.document.close();
    w.print();
  };

  // Search
  const handleSearch = term => {
    setSearchTerm(term);
    const filtered = users.filter(
      u => u.username.toLowerCase().includes(term.toLowerCase()) ||
           (u.role || "").toLowerCase().includes(term.toLowerCase()) ||
           (u.status || "").toLowerCase().includes(term.toLowerCase())
    );
    setFilteredUsers(filtered);
    setCurrentPage(1);
  };

  // Pagination
  const indexOfLast = currentPage * usersPerPage;
  const indexOfFirst = indexOfLast - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  // Edit
  const handleEdit = user => setEditingUser({ ...user });

  const saveEdit = async () => {
    try {
      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingUser)
      });
      if (!res.ok) throw new Error("Update failed");

      const updatedUser = await res.json();
      setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
      setFilteredUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
      setEditingUser(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update user!");
    }
  };

  // Delete
  const confirmDelete = async () => {
    try {
      const res = await fetch(`/api/users/${deleteUser.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setUsers(prev => prev.filter(u => u.id !== deleteUser.id));
      setFilteredUsers(prev => prev.filter(u => u.id !== deleteUser.id));
      setShowDelete(false);
    } catch (err) {
      console.error(err);
      alert("Failed to delete user!");
    }
  };

  if (loading) return <p className="p-6">Loading users...</p>;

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
          <input type="text" placeholder="Search users..." value={searchTerm} onChange={e => handleSearch(e.target.value)} className="border px-2 py-1 rounded w-60"/>
        </div>
      </div>

      {/* Users Table */}
      <table id="users-table" className="min-w-full bg-white border border-gray-200">
        <thead className="bg-gray-100">
          <tr className="text-center">
            <th className="py-2 px-4 border-b">Sr.No</th>
            <th className="py-2 px-4 border-b">User Name</th>
            <th className="py-2 px-4 border-b">Status</th>
            <th className="py-2 px-4 border-b">User Type</th>
            <th className="py-2 px-4 border-b">Action</th>
          </tr>
        </thead>
        <tbody>
          {currentUsers.map((user, index) => (
            <tr key={user.id} className="text-center">
              <td className="py-2 px-4 border-b">{indexOfFirst + index + 1}</td>
              <td className="py-2 px-4 border-b">{user.username}</td>

              {/* Status Badge */}
              <td className="py-2 px-4 border-b">
                <span className={`px-2 py-1 rounded text-white font-semibold ${
                  user.status === "Active" ? "bg-green-500" : "bg-orange-500"
                }`}>
                  {user.status}
                </span>
              </td>

              {/* Role Badge */}
              <td className="py-2 px-4 border-b">
                <span className={`px-2 py-1 rounded text-white font-semibold ${
                  user.role === "User" ? "bg-green-500" : "bg-orange-500"
                }`}>
                  {user.role}
                </span>
              </td>

              <td className="py-2 px-4 border-b flex justify-center gap-2">
                <button onClick={() => handleEdit(user)} className="px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"><FaEdit /></button>
                <button onClick={() => { setDeleteUser(user); setShowDelete(true); }} className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"><FaTrash /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4">
        <div>Showing {indexOfFirst + 1} to {Math.min(indexOfLast, filteredUsers.length)} of {filteredUsers.length} entries</div>
        <div className="flex gap-2">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)} className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50">Previous</button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i} onClick={() => setCurrentPage(i + 1)} className={`px-3 py-1 rounded ${currentPage === i + 1 ? "bg-blue-500 text-white" : "bg-gray-200"}`}>{i + 1}</button>
          ))}
          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)} className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50">Next</button>
        </div>
      </div>

      {/* Edit Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow w-96">
            <h2 className="text-xl font-bold mb-4">Edit User</h2>
            <div className="flex flex-col gap-2">
              <label>User Name</label>
              <input type="text" className="border px-2 py-1 rounded" value={editingUser.username} onChange={e => setEditingUser({ ...editingUser, username: e.target.value })}/>

              <label>User Type</label>
              <select className="border px-2 py-1 rounded" value={editingUser.role} onChange={e => setEditingUser({ ...editingUser, role: e.target.value })}>
                <option value="User">User</option>
                <option value="Vendor">Vendor</option>
              </select>

              <label>Status</label>
              <select className="border px-2 py-1 rounded" value={editingUser.status} onChange={e => setEditingUser({ ...editingUser, status: e.target.value })}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => setEditingUser(null)} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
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
            <h2 className="text-xl font-bold mb-4">Remove User</h2>
            <p>Are you sure you want to delete this user?</p>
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
