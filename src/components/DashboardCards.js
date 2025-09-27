"use client";

import { useRouter } from "next/navigation";

export default function DashboardCards({ stats }) {
  const router = useRouter();

  const cards = [
    {
      title: "Total Customers",
      count: stats.totalCustomers,
      color: "bg-blue-600",
      link: "/users",
    },
    {
      title: "Total Medicines",
      count: stats.medicinesStock,
      color: "bg-green-600",
      link: "/medicines",
    },
    {
      title: "Total Inward",
      count: stats.totalInward,
      color: "bg-yellow-600",
      link: "/inward-medicines/manage",
    },
    {
      title: "Total Outward",
      count: stats.totalOutward,
      color: "bg-red-600",
      link: "/transaction/history",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 my-6">
      {cards.map((card, index) => (
        <div
          key={index}
          className={`${card.color} text-white p-6 rounded-xl shadow-lg flex flex-col justify-between`}
        >
          <div>
            <h3 className="text-xl font-semibold">{card.title}</h3>
            <p className="text-3xl font-bold mt-2">{card.count}</p>
          </div>
          <button
            onClick={() => router.push(card.link)}
            className="mt-4 text-sm bg-white text-gray-800 px-3 py-1 rounded-lg hover:bg-gray-100 transition"
          >
            More Info →
          </button>
        </div>
      ))}
    </div>
  );
}
