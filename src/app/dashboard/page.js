"use client";

import DashboardLayout from "../../components/DashboardLayout";

export default function DashboardPage() {
  const stats = [
    { title: "Total Customers", value: 120, color: "bg-gray-400" },
    { title: "Total Medicines", value: 85, color: "bg-green-400" },
    { title: "Total Inward", value: 150, color: "bg-orange-400" },
    { title: "Total Outward", value: 90, color: "bg-blue-400" },
  ];

  return (
    <DashboardLayout>
      <div className="p-8">
        {/* <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
        <p className="mb-8 text-gray-600">
          Welcome to the Cattle Inventory Dashboard!
        </p> */}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className={`p-6 rounded-lg shadow-lg ${stat.color} text-white`}
            >
              <h2 className="text-xl font-semibold">{stat.title}</h2>
              <p className="text-3xl font-bold mt-4">{stat.value}</p>
              <button className="mt-4 bg-white text-black px-3 py-1 rounded hover:bg-gray-200 transition">
                More Info
              </button>
            </div>
          ))}
        </div>

        {/* Medicines Stock Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 rounded-lg">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left p-3 border-b">Medicine Name</th>
                <th className="text-left p-3 border-b">Stock</th>
                <th className="text-left p-3 border-b">Category</th>
                <th className="text-left p-3 border-b">Expiry Date</th>
              </tr>
            </thead>
            <tbody>
              <tr className="hover:bg-gray-50">
                <td className="p-3 border-b">Medicine A</td>
                <td className="p-3 border-b">50</td>
                <td className="p-3 border-b">Antibiotic</td>
                <td className="p-3 border-b">2025-12-31</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="p-3 border-b">Medicine B</td>
                <td className="p-3 border-b">30</td>
                <td className="p-3 border-b">Vaccine</td>
                <td className="p-3 border-b">2026-03-15</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="p-3 border-b">Medicine C</td>
                <td className="p-3 border-b">20</td>
                <td className="p-3 border-b">Vitamin</td>
                <td className="p-3 border-b">2025-11-10</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
