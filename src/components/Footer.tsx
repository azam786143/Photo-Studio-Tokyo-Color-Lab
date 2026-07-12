import React, { useState, useEffect } from "react";
import { MessageSquare, Phone, Mail, Clock, MapPin, ArrowUp } from "lucide-react";

export default function Footer({ onNavigate }: { onNavigate: (hash: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Studio hours are 09:00 to 20:00
    const checkOpenStatus = () => {
      const now = new Date();
      const currentHour = now.getHours();
      // Since studio is 9 AM to 8 PM
      setIsOpen(currentHour >= 9 && currentHour < 20);
    };

    checkOpenStatus();
    const interval = setInterval(checkOpenStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const whatsappUrl = `https://wa.me/919390285197?text=${encodeURIComponent(
    "Hello Lumina Studio, I am interested in scheduling a premium photography session or exploring artisanal framing options."
  )}`;

  return (
    <footer className="relative border-t border-[#EAEAEA] bg-[#FAFAFA] pt-16 pb-12 font-sans text-[#222222]">
      {/* Editorial Grid */}
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Studio Profile */}
          <div className="flex flex-col gap-4">
            <span className="font-sans text-sm font-bold uppercase tracking-[0.2em] text-[#222222]">
              LUMINA STUDIO
            </span>
            <p className="text-xs leading-relaxed text-gray-500">
              An elite, destination-grade photography and custom artisanal preservation framing house. We manifest raw cinematic narrative into enduring, hand-crafted museum-grade artifacts.
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className={`inline-block h-2 w-2 rounded-full ${isOpen ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`} />
              <span className="font-mono text-xs uppercase tracking-wider text-gray-700">
                {isOpen ? "Studio Open" : "Studio Closed"} (09:00 - 20:00)
              </span>
            </div>
          </div>

          {/* Location & Details */}
          <div className="flex flex-col gap-4">
            <span className="font-sans text-sm font-bold uppercase tracking-[0.2em] text-[#222222]">
              LOCATIONS
            </span>
            <div className="flex items-start gap-2 text-xs text-gray-500 leading-relaxed">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D6C7B0]" />
              <div>
                <p className="font-medium text-gray-800">Flagship Atelier</p>
                <p>Beach Road, Kirlampudi Layout,</p>
                <p>Visakhapatnam, Andhra Pradesh, India</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock className="h-4 w-4 text-[#D6C7B0]" />
              <span>Monday – Sunday · 09:00 AM – 08:00 PM IST</span>
            </div>
          </div>

          {/* Quick Direct Actions */}
          <div className="flex flex-col gap-4">
            <span className="font-sans text-sm font-bold uppercase tracking-[0.2em] text-[#222222]">
              EXPLORE
            </span>
            <ul className="flex flex-col gap-2 font-mono text-xs text-gray-500 uppercase tracking-wider">
              <li>
                <button onClick={() => onNavigate("#portfolio")} className="transition-colors hover:text-[#D6C7B0] cursor-pointer">
                  → THE SHOWCASE
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate("#visualizer")} className="transition-colors hover:text-[#D6C7B0] cursor-pointer">
                  → FRAME VISUALIZER
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate("#services")} className="transition-colors hover:text-[#D6C7B0] cursor-pointer">
                  → STUDIO SERVICE TIER
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate("#about")} className="transition-colors hover:text-[#D6C7B0] cursor-pointer">
                  → OUR ARTISANAL DUALITY
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Direct */}
          <div className="flex flex-col gap-4">
            <span className="font-sans text-sm font-bold uppercase tracking-[0.2em] text-[#222222]">
              INQUIRIES
            </span>
            <div className="flex flex-col gap-3 text-xs">
              <a
                href="tel:+919390285197"
                className="group flex items-center gap-2.5 text-gray-500 transition-colors hover:text-[#222222]"
              >
                <Phone className="h-4 w-4 text-[#D6C7B0] transition-transform group-hover:scale-110" />
                <span className="font-mono">+91 9390285197</span>
              </a>
              <a
                href="mailto:concierge@luminastudio.in"
                className="group flex items-center gap-2.5 text-gray-500 transition-colors hover:text-[#222222]"
              >
                <Mail className="h-4 w-4 text-[#D6C7B0] transition-transform group-hover:scale-110" />
                <span className="font-mono">concierge@luminastudio.in</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Banner & Scroll To Top */}
        <div className="mt-16 flex flex-col items-center justify-between gap-6 border-t border-[#EAEAEA] pt-8 md:flex-row">
          <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-gray-400">
            © {new Date().getFullYear()} LUMINA STUDIO. ALL RIGHTS RESERVED. · VISAKHAPATNAM TO GLOBAL.
          </p>
          <div className="flex items-center gap-4">
            <button
              onClick={scrollToTop}
              className="flex h-9 w-9 items-center justify-center border border-[#EAEAEA] bg-white text-gray-500 transition-colors hover:border-[#222222] hover:text-[#222222] cursor-pointer"
              title="Scroll to top"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp contact widget */}
      <div className="fixed bottom-6 left-6 z-40">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3 bg-[#1A1A1A] hover:bg-[#25D366] text-[#FAFAFA] px-4 py-3 shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all hover:translate-y-[-2px] border border-[#EAEAEA]/10 hover:border-transparent"
        >
          <div className="relative flex h-8 w-8 items-center justify-center bg-[#25D366] text-white rounded-full group-hover:bg-white group-hover:text-[#25D366] transition-colors">
            <MessageSquare className="h-4 w-4 fill-current" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>
          <div className="text-left">
            <p className="text-[9px] font-mono uppercase tracking-widest text-[#D6C7B0] group-hover:text-[#FAFAFA]">
              DIRECT WHATSAPP
            </p>
            <p className="text-xs font-bold tracking-wider font-mono">+91 9390285197</p>
          </div>
        </a>
      </div>
    </footer>
  );
}
