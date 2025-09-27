"use client";

// import Sidebar from "./Sidebar";

export default function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-gray-100 text-gray-900">
      {/* Sidebar */}
      {/* <Sidebar /> */}

      {/* Main Content */}
      <main className="flex-1 p-6">
        {/* Header */}
        {/* <header className="mb-6">Header Content</header> */}

        {children}

        {/* Footer */}
        {/* <footer className="mt-6 text-center text-gray-500">Footer Content</footer> */}
      </main>
    </div>
  );
}
