import "./globals.css";
import { Toaster } from "react-hot-toast";
import SidebarWrapper from "./SidebarWrapper"; // Client Component

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex">
        <SidebarWrapper>{children}</SidebarWrapper>
        <Toaster position="top-right" reverseOrder={false} />
      </body>
    </html>
  );
}
