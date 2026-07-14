"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import ManagementSidebar from "./ManagementSidebar";
import type { SessionData } from "@/lib/auth";
import { Menu, ShieldCheck } from "lucide-react";

interface ManagementLayoutClientProps {
  session: SessionData;
  children: React.ReactNode;
}

export default function ManagementLayoutClient({
  session,
  children
}: ManagementLayoutClientProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  // Close sidebar on route change
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-100 selection:bg-emerald-500/20 selection:text-emerald-450 transition-colors duration-200 relative">
      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-35 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Interactive Sidebar Navigation */}
      <div
        className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-out-custom lg:static lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <ManagementSidebar session={session} onClose={() => setIsSidebarOpen(false)} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Mobile Top Header */}
        <header className="lg:hidden h-16 bg-slate-950 border-b border-slate-900 flex items-center justify-between px-6 shrink-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 overflow-hidden rounded-lg bg-white flex items-center justify-center shadow">
                <img src="/logo.jpg" alt="SkillSync Icon" className="w-[140%] max-w-none h-[140%] -translate-y-[12%] object-contain" />
              </div>
              <span className="font-extrabold text-white text-sm tracking-tight">SkillSync</span>
            </div>
          </div>
          <span className="text-[10px] text-slate-400 tracking-widest font-bold uppercase">MGMT</span>
        </header>

        {/* Inner Content wrapper */}
        <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-6 md:p-10 transition-colors duration-200">
          <div className="max-w-7xl mx-auto space-y-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
