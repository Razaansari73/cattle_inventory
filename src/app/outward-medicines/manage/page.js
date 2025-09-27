"use client";

import useSWR from "swr";

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function OutwardManagePage() {
  const { data, error } = useSWR("/api/outward-medicines", fetcher);

  if (error) return <div>Error loading data</div>;
  if (!data) return <div>Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Outward Medicines</h1>
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2 border">ID</th>
            <th className="p-2 border">Manager</th>
            <th className="p-2 border">Medicine</th>
            <th className="p-2 border">Quantity</th>
            <th className="p-2 border">Created</th>
            <th className="p-2 border">Updated</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.id}>
              <td className="p-2 border">{row.id}</td>
              <td className="p-2 border">{row.manager}</td>
              <td className="p-2 border">{row.medicine}</td>
              <td className="p-2 border">{row.quantity}</td>
              <td className="p-2 border">{row.created_at}</td>
              <td className="p-2 border">{row.updated_at}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
