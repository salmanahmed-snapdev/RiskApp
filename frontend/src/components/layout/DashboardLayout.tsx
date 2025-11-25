import React from "react";
import Sidebar from "./Sidebar";
import { getUsername } from "@/lib/auth";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const username = getUsername();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex flex-col flex-1 md:ml-64"> {/* Adjust margin for fixed sidebar */}
        <header className="sticky top-0 z-40 w-full border-b bg-background p-4 shadow-sm md:pl-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Dashboard</h2>
            <div className="text-sm text-muted-foreground">
              Welcome, {username || "User"}!
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;