"use client";

export default function MedicineStock() {
  const medicines = [
    { id: 1, name: "Enrocin", stock: 120 },
    { id: 2, name: "Ivermectin", stock: 80 },
    { id: 3, name: "Albendazole", stock: 45 },
    { id: 4, name: "Oxytetracycline", stock: 200 },
  ];

  return (
    <div className="bg-white shadow-lg rounded-xl p-6 mt-6">
      <h2 className="text-2xl font-semibold mb-4">Latest Medicines</h2>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-3">#</th>
            <th className="p-3">Medicine Name</th>
            <th className="p-3">Stock</th>
          </tr>
        </thead>
        <tbody>
          {medicines.map((med) => (
            <tr key={med.id} className="border-b hover:bg-gray-50">
              <td className="p-3">{med.id}</td>
              <td className="p-3">{med.name}</td>
              <td className="p-3">{med.stock}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
