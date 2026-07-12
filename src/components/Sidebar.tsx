import React from "react";
import { Camera, Menu, X } from "lucide-react";

interface SidebarProps {
  activeHash: string;
  onNavigate: (hash: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Sidebar({
  activeHash,
  onNavigate,
  sidebarOpen,
  setSidebarOpen,
}: SidebarProps) {
  const navLinks = [
    { name: "Home Portfolio", hash: "#home" },
    { name: "Our Services", hash: "#services" },
    { name: "Art Archives", hash: "#portfolio" },
    { name: "Frame Visualizer", hash: "#visualizer" },
    { name: "Custom Frame Booking", hash: "#bookings" }, // The custom frame section
    { name: "Contact Studio", hash: "#contact" },
  ];

  return (
    <>
      {/* Mobile Sidebar Toggle Button */}
      <div className="lg:hidden fixed bottom-6 left-6 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#222222] text-[#D6C7B0] shadow-xl hover:bg-black transition-colors border border-white/10"
          id="sidebar-toggle-btn"
        >
          {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Backdrop for mobile */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-black/45 backdrop-blur-sm"
          id="sidebar-backdrop"
        />
      )}

      {/* Main Sidebar Wrapper */}
      <aside
        id="atelier-sidebar"
        className={`fixed inset-y-0 left-0 z-40 w-80 transform border-r border-[#EAEAEA] bg-[#FAFAFA] flex flex-col transition-transform duration-350 ease-[0.16,1,0.3,1] lg:translate-x-0 lg:sticky lg:h-screen lg:top-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header Branding */}
        <div className="h-20 border-b border-[#EAEAEA] flex items-center justify-between px-6 shrink-0 bg-white">
          <button
            onClick={() => {
              onNavigate("#home");
              setSidebarOpen(false);
            }}
            className="flex items-center gap-3 text-left hover:opacity-90 transition-opacity"
          >
            <div className="flex h-10 w-10 items-center justify-center bg-[#222222] text-[#D6C7B0]">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <span className="block font-sans text-lg font-bold tracking-[0.2em] text-[#222222] uppercase">
                LUMINA
              </span>
              <span className="block font-mono text-[8px] uppercase tracking-widest text-gray-400">
                Studio Atelier
              </span>
            </div>
          </button>
          <button
            className="lg:hidden text-gray-500 hover:text-black"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8">
          <div className="space-y-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#D6C7B0] block mb-4 font-bold">
              ATELIER NAVIGATION
            </span>
            <nav className="space-y-2">
              {navLinks.map((link) => {
                const isActive = activeHash === link.hash;
                return (
                  <button
                    key={link.hash}
                    onClick={() => {
                      onNavigate(link.hash);
                      setSidebarOpen(false);
                    }}
                    className={`w-full text-left py-3 px-4 transition-all font-sans text-xs uppercase tracking-widest flex items-center justify-between border ${
                      isActive
                        ? "bg-[#222222] text-[#D6C7B0] font-semibold border-[#222222] shadow-sm"
                        : "text-gray-500 hover:text-black hover:bg-[#FAFAFA] border-transparent"
                    }`}
                  >
                    <span>{link.name}</span>
                    {isActive && (
                      <div className="h-1.5 w-1.5 rounded-full bg-[#D6C7B0]" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Workspace Quick-Info Tag Footer */}
        <div className="p-4 border-t border-[#EAEAEA] bg-white text-center shrink-0">
          <p className="font-mono text-[8px] uppercase tracking-widest text-gray-400">
            Lumina Atelier V2.0
          </p>
          <p className="text-[9px] text-gray-400 mt-0.5 leading-tight">
            Premium Handcrafted Solid Frames
          </p>
        </div>
      </aside>
    </>
  );
}
