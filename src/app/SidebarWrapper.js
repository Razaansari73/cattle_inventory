"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function SidebarWrapper({ children }) {
  const pathname = usePathname();
  const hideSidebarTopbar = pathname === "/login" || pathname === "/register";

  return (
    <>
      {!hideSidebarTopbar && <Sidebar />}
      <div className="flex-1">
        {!hideSidebarTopbar && <Topbar />}
        <main className={hideSidebarTopbar ? "p-0" : "p-6"}>{children}</main>
      </div>
    </>
  );
}
