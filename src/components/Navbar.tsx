import React from "react";
import { motion } from "motion/react";
import { Camera, Calendar } from "lucide-react";

interface NavbarProps {
  activeHash: string;
  onNavigate: (hash: string) => void;
}

export default function Navbar({ activeHash, onNavigate }: NavbarProps) {
  const navLinks = [
    { name: "Home", hash: "#home" },
    { name: "Services", hash: "#services" },
    { name: "Portfolio", hash: "#portfolio" },
    { name: "Frame Visualizer", hash: "#visualizer" },
    { name: "Frame Booking", hash: "#bookings" },
    { name: "Contact", hash: "#contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#EAEAEA] bg-[#FAFAFA]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-12">
        {/* Brand Logo */}
        <button
          onClick={() => onNavigate("#home")}
          className="group flex items-center gap-3 font-sans text-left transition-opacity hover:opacity-90 cursor-pointer"
        >
          <div className="flex h-10 w-10 items-center justify-center bg-[#222222] text-[#D6C7B0] transition-colors group-hover:bg-[#D6C7B0] group-hover:text-[#222222]">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-sans text-xl font-bold tracking-[0.25em] text-[#222222] uppercase">
              LUMINA
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.15em] text-gray-500">
              Studio · Est. 2012
            </span>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = activeHash === link.hash;
            return (
              <button
                key={link.hash}
                onClick={() => onNavigate(link.hash)}
                className="relative py-2 font-sans text-xs uppercase tracking-[0.18em] text-[#222222] transition-colors hover:text-[#D6C7B0] cursor-pointer"
              >
                {link.name}
                {isActive && (
                  <motion.div
                    layoutId="activeNavLine"
                    className="absolute bottom-0 left-0 h-[2px] w-full bg-[#D6C7B0]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* CTA Button */}
        <button
          onClick={() => onNavigate("#contact")}
          className="group flex items-center gap-2 border border-[#222222] bg-[#222222] px-5 py-2.5 font-sans text-xs uppercase tracking-widest text-[#FAFAFA] transition-all hover:bg-transparent hover:text-[#222222] active:scale-95 cursor-pointer"
        >
          <Calendar className="h-3.5 w-3.5 text-[#D6C7B0] transition-colors group-hover:text-[#222222]" />
          <span>Book Now</span>
        </button>
      </div>
    </header>
  );
}
