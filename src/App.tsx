import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Camera,
  Calendar,
  Layers,
  Sparkles,
  User,
  MapPin,
  Clock,
  Phone,
  Mail,
  ArrowRight,
  Download,
  Plus,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Check,
  Smartphone,
  Upload,
  Info,
  Sliders,
  Trash2,
  Star,
  FileText
} from "lucide-react";
import { PORTFOLIO_ITEMS, SERVICES, TESTIMONIALS, FRAME_STYLES, FRAME_SIZES } from "./data";
import { PortfolioItem, ServiceItem, Testimonial, FrameStyle, FrameSize } from "./types";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Chatbot from "./components/Chatbot";
import Sidebar from "./components/Sidebar";

export default function App() {
  // Hash Routing State
  const [activeHash, setActiveHash] = useState("#home");

  // Sidebar Open State
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Custom Frame Bookings State (for booking different sizes with different prices)
  const [bookedFrames, setBookedFrames] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem("lumina_booked_frames");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [confirmedFrameBookings, setConfirmedFrameBookings] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem("lumina_confirmed_frame_bookings");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Frame booking checkout form modal states
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [frameBookingName, setFrameBookingName] = useState("");
  const [frameBookingPhone, setFrameBookingPhone] = useState("");
  const [frameBookingAddress, setFrameBookingAddress] = useState("");
  const [frameBookingDelivery, setFrameBookingDelivery] = useState<"pickup" | "delivery">("pickup");
  const [frameBookingSuccess, setFrameBookingSuccess] = useState(false);

  // Portfolio Page state
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxZoomed, setLightboxZoomed] = useState<boolean>(false);

  // Testimonial slider state
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  // Frame Visualizer state
  const [selectedFrame, setSelectedFrame] = useState<FrameStyle>(FRAME_STYLES[0]);
  const [selectedSize, setSelectedSize] = useState<FrameSize>(FRAME_SIZES[1]); // Default 11x14"
  const [mattingOption, setMattingOption] = useState<"None" | "1inch" | "2inch" | "3inch">("2inch");
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string>("");
  const [customPhotoName, setCustomPhotoName] = useState<string>("");
  const [visualizerSavedOrders, setVisualizerSavedOrders] = useState<any[]>([]);
  const [activeVisualizerPhoto, setActiveVisualizerPhoto] = useState<string>(
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200" // Default Yarada Golden Hour
  );
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [visualizerMessage, setVisualizerMessage] = useState<string | null>(null);

  // Contact / Appointment state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactService, setContactService] = useState("Wedding Photography");
  const [contactDate, setContactDate] = useState("");
  const [contactTime, setContactTime] = useState("10:00");
  const [contactNotes, setContactNotes] = useState("");
  const [confirmedBookings, setConfirmedBookings] = useState<any[]>([]);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // File input ref for visualizer
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persist custom frame bookings to local storage
  useEffect(() => {
    localStorage.setItem("lumina_booked_frames", JSON.stringify(bookedFrames));
  }, [bookedFrames]);

  useEffect(() => {
    localStorage.setItem("lumina_confirmed_frame_bookings", JSON.stringify(confirmedFrameBookings));
  }, [confirmedFrameBookings]);

  // Sync hash routing on load & change
  useEffect(() => {
    const handleHashChange = () => {
      const currentHash = window.location.hash || "#home";
      // Only set if valid hash
      const validHashes = ["#home", "#about", "#services", "#portfolio", "#visualizer", "#bookings", "#contact"];
      if (validHashes.includes(currentHash)) {
        setActiveHash(currentHash);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        // Fallback
        window.location.hash = "#home";
      }
    };

    handleHashChange(); // trigger once on load
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigateTo = (hash: string) => {
    window.location.hash = hash;
  };

  // Keyboard controls for portfolio lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") handleNextLightbox();
      if (e.key === "ArrowLeft") handlePrevLightbox();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex]);

  // Handle slide transitions for testimonials
  const handleNextTestimonial = () => {
    setTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const handlePrevTestimonial = () => {
    setTestimonialIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  // Portfolio filters
  const filteredPortfolio = activeCategory === "All"
    ? PORTFOLIO_ITEMS
    : PORTFOLIO_ITEMS.filter(item => item.category === activeCategory);

  const handleNextLightbox = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((prev) => {
      const nextIdx = (prev! + 1) % filteredPortfolio.length;
      setLightboxZoomed(false);
      return nextIdx;
    });
  };

  const handlePrevLightbox = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((prev) => {
      const prevIdx = (prev! - 1 + filteredPortfolio.length) % filteredPortfolio.length;
      setLightboxZoomed(false);
      return prevIdx;
    });
  };

  // Handle Photo selection/drag-drop in visualizer
  const handlePhotoUpload = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file.");
      return;
    }
    const url = URL.createObjectURL(file);
    setCustomPhotoUrl(url);
    setCustomPhotoName(file.name);
    setActiveVisualizerPhoto(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handlePhotoUpload(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeave = () => {
    setIsDraggingFile(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handlePhotoUpload(e.dataTransfer.files[0]);
    }
  };

  // Calculate pricing for visualizer
  const getMattingPadding = () => {
    switch (mattingOption) {
      case "None": return "0px";
      case "1inch": return "16px";
      case "2inch": return "32px";
      case "3inch": return "48px";
    }
  };

  const getMattingPrice = () => {
    switch (mattingOption) {
      case "None": return 0;
      case "1inch": return 300;
      case "2inch": return 600;
      case "3inch": return 900;
    }
  };

  const totalPrice = selectedFrame.basePrice + selectedSize.basePrice + getMattingPrice();

  // Download visualizer composition preview
  const handleDownloadPreview = () => {
    setVisualizerMessage("Preparing high-fidelity composition layout...");
    setTimeout(() => {
      const link = document.createElement("a");
      link.href = activeVisualizerPhoto;
      link.download = `Lumina_Visualizer_${selectedFrame.id}_${selectedSize.id}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setVisualizerMessage("Bespoke preview downloaded successfully!");
      setTimeout(() => setVisualizerMessage(null), 4000);
    }, 1500);
  };

  // Add order from visualizer
  const handleAddToOrder = () => {
    const newOrder = {
      id: `ord-${Date.now()}`,
      frame: selectedFrame.name,
      size: selectedSize.name,
      matting: mattingOption === "None" ? "No Matting" : `${mattingOption.replace("inch", " Inch")} Matting`,
      price: totalPrice,
      photo: activeVisualizerPhoto,
      photoName: customPhotoName || "Portfolio Standard Collection"
    };

    setVisualizerSavedOrders((prev) => [newOrder, ...prev]);
    setVisualizerMessage("Added composition to your temporary atelier order successfully!");
    setTimeout(() => setVisualizerMessage(null), 4000);
  };

  const handleRemoveOrder = (id: string) => {
    setVisualizerSavedOrders((prev) => prev.filter(o => o.id !== id));
  };

  // Add frame to bookings list
  const handleAddFrameToBookings = (style: FrameStyle, size: FrameSize, price: number, photo: string) => {
    const newBookedFrame = {
      id: `bkframe-${Date.now()}`,
      frameStyleId: style.id,
      frameName: style.name,
      sizeId: size.id,
      sizeName: size.name,
      price: price,
      photo: photo,
      matting: mattingOption === "None" ? "No Matting" : `${mattingOption.replace("inch", " Inch")} Matting`,
      created: new Date().toLocaleString()
    };
    setBookedFrames((prev) => [newBookedFrame, ...prev]);
    setVisualizerMessage(`Success! Added the ${size.name} ${style.name} Frame (₹${price}) to your custom booking list.`);
    setTimeout(() => setVisualizerMessage(null), 5000);
  };

  const handleRemoveBookedFrame = (id: string) => {
    setBookedFrames((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCheckoutFrameBookings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!frameBookingName || !frameBookingPhone) {
      alert("Please enter Name and WhatsApp Number to book.");
      return;
    }

    const newBookingOrder = {
      id: `order-${Math.floor(100000 + Math.random() * 900000)}`,
      patronName: frameBookingName,
      phone: frameBookingPhone,
      deliveryType: frameBookingDelivery,
      address: frameBookingDelivery === "delivery" ? frameBookingAddress : "Store Pickup - Visakhapatnam Showroom",
      items: [...bookedFrames],
      totalAmount: bookedFrames.reduce((acc, curr) => acc + curr.price, 0),
      created: new Date().toLocaleString(),
      status: "Confirmed"
    };

    setConfirmedFrameBookings((prev) => [newBookingOrder, ...prev]);
    setBookedFrames([]); // Clear current booking list
    setFrameBookingSuccess(true);
  };

  // Contact submit callback
  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactPhone || !contactDate) {
      alert("Please fill out Name, Phone, and Preferred Consultation Date.");
      return;
    }

    const booking = {
      id: `bk-${Date.now()}`,
      name: contactName,
      email: contactEmail || "Not Provided",
      phone: contactPhone,
      service: contactService,
      date: contactDate,
      time: contactTime,
      notes: contactNotes || "No additional requirements specified.",
      created: new Date().toLocaleString()
    };

    setConfirmedBookings((prev) => [booking, ...prev]);
    setBookingSuccess(true);
    
    // Clear inputs
    setContactName("");
    setContactEmail("");
    setContactPhone("");
    setContactNotes("");
  };

  // Direct service card deep links to booking
  const handleBookServiceTier = (serviceTitle: string) => {
    setContactService(serviceTitle);
    navigateTo("#contact");
  };

  return (
    <div className="min-h-screen flex bg-[#FAFAFA] font-sans text-[#222222] relative overflow-x-hidden">
      {/* Left Sidebar Panel */}
      <Sidebar
        activeHash={activeHash}
        onNavigate={navigateTo}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Right Main Content Panel */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Sticky Premium Navigation */}
        <Navbar activeHash={activeHash} onNavigate={navigateTo} />

        {/* Main Container with Page Switcher & Transitions */}
        <main className="flex-grow">
          <AnimatePresence mode="wait">
          {/* HOME PAGE */}
          {activeHash === "#home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              {/* Hero Banner Section (Geometric Asymmetrical Modernist Grid) */}
              <section className="border-b border-[#EAEAEA] bg-white">
                <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-px bg-[#EAEAEA]">
                  {/* Left Column Text Presentation */}
                  <div className="lg:col-span-7 bg-white p-8 md:p-16 lg:p-20 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-6">
                        <span className="h-[1px] w-6 bg-[#D6C7B0]" />
                        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#D6C7B0] font-bold">
                          EST. 2012 — VISAKHAPATNAM Atelier
                        </span>
                      </div>
                      
                      <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif tracking-tight leading-[0.95] text-[#222222]">
                        Capture Every <br />
                        Moment <span className="italic font-light text-gray-500">Beautifully</span>
                      </h1>
                      
                      <p className="mt-8 text-sm md:text-base text-gray-500 leading-relaxed max-w-lg">
                        Elite fine-art photography and custom museum-grade preservation framing. Serving an international, art-conscious clientele from our coastal sanctuary in India. We manifest temporary light into permanent architecture.
                      </p>

                      <div className="mt-10 flex flex-wrap gap-4">
                        <button
                          onClick={() => navigateTo("#portfolio")}
                          className="border border-[#222222] bg-[#222222] text-white hover:bg-transparent hover:text-[#222222] px-8 py-4 text-[10px] uppercase tracking-[0.2em] transition-all duration-300 font-sans font-bold active:scale-95 cursor-pointer"
                        >
                          Explore Showcase
                        </button>
                        <button
                          onClick={() => navigateTo("#services")}
                          className="border border-[#EAEAEA] bg-[#FAFAFA] hover:border-[#222222] hover:bg-white text-[#222222] px-8 py-4 text-[10px] uppercase tracking-[0.2em] transition-all duration-300 font-sans font-bold active:scale-95 cursor-pointer"
                        >
                          Studio Pricing
                        </button>
                      </div>
                    </div>

                    {/* Metadata strip */}
                    <div className="mt-16 pt-8 border-t border-[#F0F0F0] flex flex-wrap justify-between gap-6">
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-widest text-gray-400">CAMERA SPECIFICATION</p>
                        <p className="font-sans text-xs font-semibold text-gray-800 mt-1">Medium Format Hasselblad & GFX</p>
                      </div>
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-widest text-gray-400">PRESERVATION STANDARD</p>
                        <p className="font-sans text-xs font-semibold text-gray-800 mt-1">100% Acid-free Archival Matting</p>
                      </div>
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-widest text-gray-400">GLOBAL DISTRIBUTION</p>
                        <p className="font-sans text-xs font-semibold text-gray-800 mt-1">Visakhapatnam to London & NY</p>
                      </div>
                    </div>
                  </div>

                  {/* Right Column Featured Visual Elements */}
                  <div className="lg:col-span-5 bg-[#FAFAFA] relative overflow-hidden flex items-center justify-center p-8 md:p-12 lg:p-16">
                    {/* Abstract background lines */}
                    <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-20 pointer-events-none">
                      <div className="border-r border-b border-[#D6C7B0]" />
                      <div className="border-r border-b border-[#D6C7B0]" />
                      <div className="border-b border-[#D6C7B0]" />
                      <div className="border-r border-b border-[#D6C7B0]" />
                      <div className="border-r border-b border-[#D6C7B0]" />
                      <div className="border-b border-[#D6C7B0]" />
                    </div>

                    {/* Highly polished mock-up fine-art frame showing premium craft */}
                    <div className="relative z-10 w-full max-w-sm bg-white p-6 shadow-2xl border border-[#EAEAEA]">
                      <div className="border-8 border-[#3D1A0B] p-4 bg-[#FDFDFD] shadow-[inset_0_0_8px_rgba(0,0,0,0.5)]">
                        {/* 1 inch matting effect */}
                        <div className="border border-[#E2E2E2] p-4 bg-white">
                          <img
                            src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=600"
                            alt="Visualizer preview"
                            className="w-full object-cover aspect-[4/5] filter grayscale contrast-125"
                          />
                        </div>
                      </div>
                      <div className="mt-4 text-center">
                        <span className="font-serif italic text-xs text-gray-500 block">"Celestial vows under the banyan canopy"</span>
                        <span className="font-mono text-[8px] text-gray-400 uppercase tracking-widest block mt-1">
                          Framed in Classic Mahogany (24x30")
                        </span>
                      </div>
                    </div>

                    {/* Bottom Floating Tag */}
                    <div className="absolute bottom-6 right-6 bg-[#222222] text-[#D6C7B0] px-4 py-2 font-mono text-[9px] uppercase tracking-[0.2em]">
                      SINCE 2012
                    </div>
                  </div>
                </div>
              </section>

              {/* Bento Grid Highlights (Professional setups and preservation craft) */}
              <section className="py-20 border-b border-[#EAEAEA] bg-[#FAFAFA]">
                <div className="mx-auto max-w-7xl px-6 md:px-12">
                  <div className="max-w-xl mb-16">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6C7B0] font-bold block mb-2">[ THE ATELIER PILLARS ]</span>
                    <h2 className="text-3xl md:text-4xl font-serif text-[#222222] tracking-tight">
                      A disciplined fusion of raw cinematic narrative and structural geometry.
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
                    {/* Card 1: Photography */}
                    <div className="lg:col-span-7 bg-white border border-[#EAEAEA] p-8 md:p-10 flex flex-col justify-between transition-all hover:border-gray-400">
                      <div>
                        <span className="font-mono text-[9px] uppercase tracking-widest text-[#D6C7B0] block mb-4">[01 / CINEMATIC PHOTOGRAPHY]</span>
                        <h3 className="text-xl md:text-2xl font-serif mb-4">Capturing Depth with Hasselblad systems</h3>
                        <p className="text-xs text-gray-500 leading-relaxed max-w-md">
                          We bypass standard photographic templates. Utilizing medium format digital backs and carefully orchestrated strobe arrays, we record extreme texture, authentic human drama, and atmospheric depth that is uncompromised.
                        </p>
                      </div>
                      <div className="mt-8 flex items-center gap-3 text-xs font-mono uppercase tracking-wider text-[#222222] hover:text-[#D6C7B0] cursor-pointer" onClick={() => navigateTo("#portfolio")}>
                        <span>Explore the collection</span>
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>

                    {/* Card 2: Framing */}
                    <div className="lg:col-span-5 bg-white border border-[#EAEAEA] p-8 md:p-10 flex flex-col justify-between transition-all hover:border-gray-400">
                      <div>
                        <span className="font-mono text-[9px] uppercase tracking-widest text-[#D6C7B0] block mb-4">[02 / ARTISANAL PRESERVATION]</span>
                        <h3 className="text-xl md:text-2xl font-serif mb-4">Museum-Grade Joinery</h3>
                        <p className="text-xs text-gray-500 leading-relaxed">
                          Custom preservation framing is an architectural discipline. We hand-select premium sustainable mahogany, brushed brass, and cold-rolled anodized metals. All mount boards are acid-free, sealing memories for decades.
                        </p>
                      </div>
                      <div className="mt-8 flex items-center gap-3 text-xs font-mono uppercase tracking-wider text-[#222222] hover:text-[#D6C7B0] cursor-pointer" onClick={() => navigateTo("#visualizer")}>
                        <span>Try Interactive Visualizer</span>
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>

                    {/* Card 3: Visakhapatnam Atelier */}
                    <div className="lg:col-span-5 bg-[#222222] text-white p-8 md:p-10 flex flex-col justify-between">
                      <div>
                        <span className="font-mono text-[9px] text-[#D6C7B0] uppercase tracking-widest block mb-4">[03 / SPATIAL SANCTUARY]</span>
                        <h3 className="text-xl md:text-2xl font-serif text-[#FAFAFA] mb-4">The Kirlampudi Coastal Lab</h3>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          Nestled in the prestigious beach coordinates of Visakhapatnam, our flagship studio is framed by high ceilings and soft ocean-diffused natural light. An ideal spatial design that hosts international patrons.
                        </p>
                      </div>
                      <div className="mt-8 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#D6C7B0]">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>Visakhapatnam, AP, India</span>
                      </div>
                    </div>

                    {/* Card 4: Global Distribution */}
                    <div className="lg:col-span-7 bg-white border border-[#EAEAEA] p-8 md:p-10 flex flex-col justify-between transition-all hover:border-gray-400">
                      <div>
                        <span className="font-mono text-[9px] uppercase tracking-widest text-[#D6C7B0] block mb-4">[04 / TAILORED ARCHIVES]</span>
                        <h3 className="text-xl md:text-2xl font-serif mb-4">Custom Sizing & Global Safekeeping</h3>
                        <p className="text-xs text-gray-500 leading-relaxed">
                          We dispatch finished framed artwork globally in secure, climate-insulated packaging. From premium 8x10 portrait gifts to stunning 24x36 gallery centrepieces, we ensure safe integration to your home sanctuary.
                        </p>
                      </div>
                      <div className="mt-8 grid grid-cols-3 gap-2 font-mono text-[9px] uppercase tracking-widest text-gray-400 border-t border-[#F0F0F0] pt-6">
                        <div>
                          <p className="text-[#222222] font-bold text-xs">8x10" to 24x36"</p>
                          <p className="mt-1">Standard Sizing</p>
                        </div>
                        <div>
                          <p className="text-[#222222] font-bold text-xs">0.5mm - 3.0mm</p>
                          <p className="mt-1">Spacers & Mats</p>
                        </div>
                        <div>
                          <p className="text-[#222222] font-bold text-xs">Global Air</p>
                          <p className="mt-1">Insured Transit</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Testimonial Elegant Slider Section */}
              <section className="py-24 border-b border-[#EAEAEA] bg-white text-[#222222]">
                <div className="mx-auto max-w-7xl px-6 md:px-12">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-16 gap-6">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6C7B0] font-bold block mb-2">[ VERIFIED PATRON VERDICT ]</span>
                      <h2 className="text-3xl md:text-4xl font-serif tracking-tight">The Lumina Legacy</h2>
                    </div>
                    {/* Slider Navigation Controls */}
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-xs uppercase tracking-widest text-gray-400">
                        [{String(testimonialIndex + 1).padStart(2, '0')} / {String(TESTIMONIALS.length).padStart(2, '0')}]
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={handlePrevTestimonial}
                          className="h-10 w-10 flex items-center justify-center border border-[#EAEAEA] hover:border-[#222222] transition-colors bg-[#FAFAFA] text-[#222222] cursor-pointer"
                          aria-label="Previous testimonial"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          onClick={handleNextTestimonial}
                          className="h-10 w-10 flex items-center justify-center border border-[#EAEAEA] hover:border-[#222222] transition-colors bg-[#FAFAFA] text-[#222222] cursor-pointer"
                          aria-label="Next testimonial"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Active Testimonial Card */}
                  <div className="bg-[#FAFAFA] border border-[#EAEAEA] p-8 md:p-16 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5 font-serif text-[180px] leading-none select-none">
                      “
                    </div>
                    
                    <div className="relative z-10 max-w-3xl">
                      {/* Star ratings */}
                      <div className="flex gap-1 mb-6 text-[#D6C7B0]">
                        {Array.from({ length: TESTIMONIALS[testimonialIndex].rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>

                      <p className="text-lg md:text-2xl font-serif text-gray-800 italic leading-relaxed">
                        "{TESTIMONIALS[testimonialIndex].content}"
                      </p>

                      <div className="mt-8 pt-8 border-t border-[#EAEAEA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <p className="font-sans text-sm font-bold tracking-wider text-[#222222]">
                            {TESTIMONIALS[testimonialIndex].author}
                          </p>
                          <p className="font-mono text-[10px] uppercase tracking-widest text-gray-400 mt-0.5">
                            {TESTIMONIALS[testimonialIndex].role}
                          </p>
                        </div>
                        <div className="bg-[#222222] text-[#D6C7B0] px-4 py-1.5 font-mono text-[9px] uppercase tracking-widest">
                          {TESTIMONIALS[testimonialIndex].project}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* ABOUT PAGE */}
          {activeHash === "#about" && (
            <motion.div
              key="about"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24"
            >
              {/* Asymmetrical layout diving into the dual expertise */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                {/* Left side: Heading and overview */}
                <div className="lg:col-span-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#D6C7B0] font-bold block mb-3">
                    [ ATELIER DUALITY ]
                  </span>
                  <h1 className="text-4xl md:text-5xl font-serif text-[#222222] tracking-tight leading-none">
                    Two Disciplines. <br />
                    One Singular Standard.
                  </h1>
                  <p className="mt-6 text-sm text-gray-500 leading-relaxed">
                    Lumina Studio was founded in 2012 along the coastal shores of Visakhapatnam to resolve a persistent tension: fine art digital photography was expanding, but physical preservation was decaying. We merged a world-class medium format capture suite with a traditional hand-joined master carpentry and gilded framing lab.
                  </p>

                  <div className="mt-10 border-l-2 border-[#D6C7B0] pl-6 space-y-4">
                    <p className="font-serif italic text-sm text-gray-600">
                      "A photograph is only complete when it is anchored into the structural grain of solid wood or metal. Only then is it a preserved relic."
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-widest text-gray-400">
                      — Sridhar Patnaik, Founder & Chief Carpenter
                    </p>
                  </div>
                </div>

                {/* Right side: Detailed split of photography & framing */}
                <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-8 bg-[#FAFAFA] p-8 border border-[#EAEAEA]">
                  {/* Duality Pillar 1 */}
                  <div className="flex flex-col justify-between bg-white p-6 border border-[#EAEAEA]">
                    <div>
                      <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-3">[PILLAR I]</span>
                      <h3 className="text-lg font-bold font-sans uppercase tracking-widest text-[#222222] mb-3">
                        The Cinematic Capture
                      </h3>
                      <p className="text-xs text-gray-500 leading-relaxed mb-4">
                        Operating under continuous, cold daylight setups and using ultra-high definition medium format systems, our photography group seeks raw human interaction. We bypass standard wedding presets to capture raw, authentic emotional frequencies.
                      </p>
                    </div>
                    <ul className="text-[10px] font-mono text-gray-400 space-y-1 bg-[#FAFAFA] p-3 border-t border-[#F0F0F0]">
                      <li>· GFX 100S 102-Megapixel sensor</li>
                      <li>· Prime 110mm fine-art portrait lens</li>
                      <li>· Natural color chemistry profiles</li>
                    </ul>
                  </div>

                  {/* Duality Pillar 2 */}
                  <div className="flex flex-col justify-between bg-white p-6 border border-[#EAEAEA]">
                    <div>
                      <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-3">[PILLAR II]</span>
                      <h3 className="text-lg font-bold font-sans uppercase tracking-widest text-[#222222] mb-3">
                        The Preservation Lab
                      </h3>
                      <p className="text-xs text-gray-500 leading-relaxed mb-4">
                        In our woodworking facility, we craft solid mahogany, ash, and anodized aluminum profiles. Every join is custom-cut with zero spacing tolerances. All frames integrate 100% acid-free museum cotton mats and anti-reflective preservation glass.
                      </p>
                    </div>
                    <ul className="text-[10px] font-mono text-gray-400 space-y-1 bg-[#FAFAFA] p-3 border-t border-[#F0F0F0]">
                      <li>· Seamless mitered carpentry</li>
                      <li>· Acid-free backing boards</li>
                      <li>· Pure gold leaf & anodized metal</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Our Values section */}
              <div className="mt-24 border-t border-[#EAEAEA] pt-16">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  <div className="p-4 bg-white border border-[#EAEAEA]">
                    <span className="font-mono text-xs uppercase text-[#D6C7B0] block mb-2">[01 / CRAFT INTEGRITY]</span>
                    <h4 className="font-serif text-lg text-[#222222] mb-2">Zero Shortcuts</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      We never use compressed plastics, cheap veneer, or basic factory-made frame channels. Every frame is planed and oiled individually.
                    </p>
                  </div>
                  <div className="p-4 bg-white border border-[#EAEAEA]">
                    <span className="font-mono text-xs uppercase text-[#D6C7B0] block mb-2">[02 / LOCAL TO GLOBAL]</span>
                    <h4 className="font-serif text-lg text-[#222222] mb-2">Heritage Sustainable</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      Our mahogany is ethically sourced from local certified plantations in southern India. We support native woodworking traditions.
                    </p>
                  </div>
                  <div className="p-4 bg-white border border-[#EAEAEA]">
                    <span className="font-mono text-xs uppercase text-[#D6C7B0] block mb-2">[03 / ABSOLUTE SECURE]</span>
                    <h4 className="font-serif text-lg text-[#222222] mb-2">10-Year Archival Guard</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      All physical framed outputs are registered with unique digital archive keys ensuring custom repairs or expansion services.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* SERVICES PAGE */}
          {activeHash === "#services" && (
            <motion.div
              key="services"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24"
            >
              <div className="max-w-xl mb-16">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6C7B0] font-bold block mb-2">
                  [ BESPOKE TIERS ]
                </span>
                <h1 className="text-4xl font-serif text-[#222222] tracking-tight leading-none">
                  Curated Studio Services
                </h1>
                <p className="mt-4 text-xs text-gray-500">
                  Transparent, comprehensive photography packages and artisanal framing integrations. Deep-linking triggers are available below to book immediately or preview on our canvas.
                </p>
              </div>

              {/* Service Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {SERVICES.map((srv) => (
                  <div key={srv.id} className="bg-white border border-[#EAEAEA] flex flex-col justify-between p-6 sm:p-8 transition-all hover:border-gray-400">
                    <div>
                      <div className="flex justify-between items-start gap-4 mb-6">
                        <h2 className="text-xl sm:text-2xl font-serif text-[#222222]">{srv.title}</h2>
                        <span className="font-mono text-xs font-bold text-[#D6C7B0] bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1 text-right">
                          {srv.startingPrice}
                        </span>
                      </div>

                      <p className="text-xs text-gray-500 leading-relaxed mb-6">
                        {srv.description}
                      </p>

                      <div className="space-y-3 mb-8">
                        <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-1">
                          Included In Tier
                        </span>
                        {srv.features.map((feat, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 text-xs text-gray-600">
                            <Check className="h-4 w-4 shrink-0 text-[#D6C7B0]" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-6 border-t border-[#F0F0F0]">
                      <button
                        onClick={() => handleBookServiceTier(srv.title)}
                        className="flex-1 min-w-[140px] bg-[#222222] text-[#FAFAFA] text-[10px] uppercase tracking-widest py-3 hover:bg-black transition-colors font-semibold cursor-pointer text-center"
                      >
                        Book This Tier
                      </button>
                      <button
                        onClick={() => navigateTo("#visualizer")}
                        className="flex-1 min-w-[140px] border border-[#EAEAEA] text-[#222222] text-[10px] uppercase tracking-widest py-3 hover:border-[#222222] transition-colors font-semibold cursor-pointer text-center"
                      >
                        Visualize Frame
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Consultation Info */}
              <div className="mt-16 bg-[#FAFAFA] border border-[#EAEAEA] p-8 text-center max-w-3xl mx-auto">
                <Info className="h-5 w-5 text-[#D6C7B0] mx-auto mb-3" />
                <h3 className="font-serif text-lg text-[#222222] mb-2">Bespoke Enterprise Framing Commission</h3>
                <p className="text-xs text-gray-500 leading-relaxed max-w-xl mx-auto">
                  Do you require high-volume custom mitered preservation framing or large corporate photo installations? We collaborate with interior designers, hotels, and galleries globally. Speak with our founder for bespoke estimates.
                </p>
                <button
                  onClick={() => navigateTo("#contact")}
                  className="mt-4 font-mono text-[10px] uppercase tracking-widest text-[#222222] hover:text-[#D6C7B0] font-bold"
                >
                  Initiate Commercial Consultation →
                </button>
              </div>
            </motion.div>
          )}

          {/* PORTFOLIO PAGE */}
          {activeHash === "#portfolio" && (
            <motion.div
              key="portfolio"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24"
            >
              {/* Heading */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6C7B0] font-bold block mb-2">
                    [ ATELIER ARCHIVES ]
                  </span>
                  <h1 className="text-4xl font-serif text-[#222222] tracking-tight">
                    The Fine Art Showcase
                  </h1>
                </div>

                {/* Categories filter */}
                <div className="flex flex-wrap gap-2">
                  {["All", "Weddings", "Portraits", "Editorial", "Framing"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setActiveCategory(cat);
                        setLightboxZoomed(false);
                      }}
                      className={`px-4 py-1.5 font-mono text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                        activeCategory === cat
                          ? "bg-[#222222] text-[#FAFAFA] border-[#222222]"
                          : "bg-white text-gray-500 border-[#EAEAEA] hover:border-gray-400"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Media Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredPortfolio.map((item, index) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      // Find actual index in filtered list
                      setLightboxIndex(index);
                      setLightboxZoomed(false);
                    }}
                    className="group bg-white border border-[#EAEAEA] p-3 cursor-pointer transition-all hover:border-gray-400"
                  >
                    <div className="overflow-hidden bg-[#FAFAFA] relative">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4 text-center">
                        <div className="text-white">
                          <Maximize2 className="h-5 w-5 text-[#D6C7B0] mx-auto mb-2" />
                          <span className="font-mono text-[9px] uppercase tracking-widest text-gray-300 block">
                            OPEN LIGHTBOX
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-1.5">
                      <div className="flex justify-between items-center text-[9px] font-mono uppercase tracking-widest text-gray-400">
                        <span>{item.category}</span>
                        <span>{item.date}</span>
                      </div>
                      <h3 className="font-serif text-sm text-[#222222] truncate" title={item.title}>
                        {item.title}
                      </h3>
                      <div className="flex gap-1.5 items-center font-mono text-[8px] text-gray-500 truncate">
                        <Smartphone className="h-3 w-3 text-[#D6C7B0] shrink-0" />
                        <span>{item.camera}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Full-Screen Lightbox Component */}
              <AnimatePresence>
                {lightboxIndex !== null && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 bg-[#222222]/98 backdrop-blur-sm flex flex-col justify-between p-6"
                    onClick={() => setLightboxIndex(null)}
                  >
                    {/* Lightbox Header */}
                    <div
                      className="flex items-center justify-between text-white border-b border-white/10 pb-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div>
                        <span className="font-mono text-[10px] text-[#D6C7B0] uppercase tracking-widest">
                          {filteredPortfolio[lightboxIndex].category} · {lightboxIndex + 1} of {filteredPortfolio.length}
                        </span>
                        <h2 className="font-serif text-lg leading-tight mt-1 text-[#FAFAFA]">
                          {filteredPortfolio[lightboxIndex].title}
                        </h2>
                      </div>
                      <button
                        onClick={() => setLightboxIndex(null)}
                        className="h-10 w-10 flex items-center justify-center border border-white/20 hover:border-white text-white bg-white/5 transition-all cursor-pointer font-mono text-xs uppercase"
                        title="Close Gallery [Esc]"
                      >
                        [✕]
                      </button>
                    </div>

                    {/* Lightbox Main Stage */}
                    <div
                      className="flex-1 flex items-center justify-center relative overflow-hidden my-6"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Left navigation arrow */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrevLightbox();
                        }}
                        className="absolute left-4 z-10 h-14 w-14 flex items-center justify-center border border-white/20 hover:border-white text-white bg-[#222222]/80 transition-all cursor-pointer"
                        title="Previous Photo"
                      >
                        <ChevronLeft className="h-8 w-8" />
                      </button>

                      {/* Display Image with double click zoom */}
                      <div
                        className="relative max-w-full max-h-[70vh] flex flex-col items-center justify-center cursor-zoom-in"
                        onClick={() => setLightboxZoomed(!lightboxZoomed)}
                      >
                        <motion.img
                          key={filteredPortfolio[lightboxIndex].id}
                          src={filteredPortfolio[lightboxIndex].imageUrl}
                          alt={filteredPortfolio[lightboxIndex].title}
                          animate={{ scale: lightboxZoomed ? 1.5 : 1 }}
                          transition={{ type: "spring", damping: 25, stiffness: 200 }}
                          className="max-w-[90vw] max-h-[65vh] object-contain shadow-2xl border-4 border-white/5"
                        />
                        <div className="absolute bottom-3 bg-black/75 px-4 py-1.5 font-mono text-[8px] uppercase tracking-widest text-[#D6C7B0]">
                          {lightboxZoomed ? "Double-tap to Zoom Out" : "Click / Double-tap Image to Zoom (GFX Detail)"}
                        </div>
                      </div>

                      {/* Right navigation arrow */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNextLightbox();
                        }}
                        className="absolute right-4 z-10 h-14 w-14 flex items-center justify-center border border-white/20 hover:border-white text-white bg-[#222222]/80 transition-all cursor-pointer"
                        title="Next Photo"
                      >
                        <ChevronRight className="h-8 w-8" />
                      </button>
                    </div>

                    {/* Lightbox Footer specifications bar */}
                    <div
                      className="grid grid-cols-1 md:grid-cols-4 gap-6 text-white border-t border-white/10 pt-4 font-mono text-[9px] uppercase tracking-widest"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div>
                        <p className="text-gray-400">GEOGRAPHIC LOCATION</p>
                        <p className="text-white font-bold mt-1">{filteredPortfolio[lightboxIndex].location}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">CAMERA BODY</p>
                        <p className="text-white font-bold mt-1">{filteredPortfolio[lightboxIndex].camera}</p>
                      </div>
                      <div>
                        <p className="text-gray-400"> bespoken LENS</p>
                        <p className="text-white font-bold mt-1">{filteredPortfolio[lightboxIndex].lens}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">EXPOSURE RATIO</p>
                        <p className="text-[#D6C7B0] font-bold mt-1">{filteredPortfolio[lightboxIndex].settings}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* INTERACTIVE FRAME VISUALIZER */}
          {activeHash === "#visualizer" && (
            <motion.div
              key="visualizer"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24"
            >
              {/* Grid split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                {/* Left side: Canvas mock-up display */}
                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#D6C7B0] font-bold block mb-2">
                      [ REAL-TIME CANVAS V2.0 ]
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-serif text-[#222222] tracking-tight">
                      Artisanal Frame Visualizer
                    </h1>
                    <p className="mt-2 text-xs text-gray-500">
                      Upload your own digital canvas or use our exquisite preset captures to experience our museum-grade solid wooden and anodized metal framing channels dynamically.
                    </p>
                  </div>

                  {/* Active Visualizer Mock-Up */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`mt-8 flex-1 min-h-[400px] border border-dashed flex flex-col items-center justify-center p-8 transition-colors bg-white ${
                      isDraggingFile ? "border-[#D6C7B0] bg-[#FAFAFA]" : "border-[#EAEAEA]"
                    }`}
                  >
                    {/* Realistic Frame Composition */}
                    <div
                      className={`transition-all duration-300 shadow-2xl relative flex items-center justify-center p-6`}
                      style={{
                        border: selectedFrame.borderStyle,
                        boxShadow: "inset 0 0 10px rgba(0,0,0,0.6), 0 20px 40px rgba(0,0,0,0.2)",
                        maxWidth: "100%",
                      }}
                    >
                      {/* Double-Matting border (p-6 translates to simulated 2-inch mat board) */}
                      <div
                        className="bg-[#FAFAFA] border shadow-[inset_0_0_4px_rgba(0,0,0,0.1)] transition-all"
                        style={{
                          borderColor: selectedFrame.innerBorderColor,
                          padding: getMattingPadding(),
                        }}
                      >
                        {/* Display image */}
                        <div className={`overflow-hidden bg-[#EAEAEA] relative ${selectedSize.displaySize}`}>
                          <img
                            src={activeVisualizerPhoto}
                            alt="Visualizer item"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex flex-col items-center gap-2">
                      <p className="font-mono text-[10px] text-gray-400 uppercase tracking-widest">
                        {customPhotoName ? `Uploaded: ${customPhotoName}` : "Displaying Portfolio Presets"}
                      </p>
                      <div className="flex gap-4">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center gap-2 bg-white border border-[#EAEAEA] hover:border-[#222222] px-4 py-2 font-mono text-[9px] uppercase tracking-widest text-[#222222] transition-colors cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5 text-[#D6C7B0]" />
                          <span>Upload custom photo</span>
                        </button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Preset photo options picker */}
                  <div className="mt-8">
                    <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-3">
                      Select Preset Fine-Art Photo
                    </span>
                    <div className="grid grid-cols-4 gap-3">
                      {PORTFOLIO_ITEMS.slice(0, 4).map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setCustomPhotoUrl("");
                            setCustomPhotoName("");
                            setActiveVisualizerPhoto(item.imageUrl);
                          }}
                          className={`group relative h-16 border-2 overflow-hidden cursor-pointer ${
                            activeVisualizerPhoto === item.imageUrl ? "border-[#D6C7B0]" : "border-[#EAEAEA] hover:border-gray-400"
                          }`}
                          title={item.title}
                        >
                          <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="font-mono text-[7px] text-white uppercase tracking-widest text-center px-1">
                              USE
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right side: Interactive configuration controls */}
                <div className="lg:col-span-5 bg-white border border-[#EAEAEA] p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400">[ CONFIGURATION ]</span>
                      <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400">V 2.0</span>
                    </div>

                    {/* Frame style pick */}
                    <div className="mb-6">
                      <label className="font-mono text-[10px] uppercase tracking-widest text-gray-400 block mb-3">
                        1. Select Artisanal Frame Style
                      </label>
                      <div className="grid grid-cols-5 gap-2.5">
                        {FRAME_STYLES.map((style) => (
                          <button
                            key={style.id}
                            onClick={() => setSelectedFrame(style)}
                            className={`h-12 border-2 transition-all relative cursor-pointer ${
                              selectedFrame.id === style.id
                                ? "border-[#222222] scale-105"
                                : "border-[#EAEAEA] hover:border-gray-400"
                            } ${
                              style.id === "luxury-gold" ? "gold-grain" :
                              style.id === "classic-wood" ? "wood-grain" :
                              style.id === "minimal-silver" ? "silver-grain" :
                              style.colorClass
                            }`}
                            title={style.name}
                          >
                            {selectedFrame.id === style.id && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                                <Check className={`h-4 w-4 ${style.id === "elegant-white" ? "text-black" : "text-white"}`} />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                      <div className="mt-3 bg-[#FAFAFA] border border-[#EAEAEA] p-3 text-xs">
                        <p className="font-bold text-gray-800">{selectedFrame.name}</p>
                        <p className="text-gray-400 text-[11px] mt-0.5 leading-relaxed">{selectedFrame.description}</p>
                      </div>
                    </div>

                    {/* Size drop down */}
                    <div className="mb-6">
                      <label className="font-mono text-[10px] uppercase tracking-widest text-gray-400 block mb-3">
                        2. Frame Sizing (Standard)
                      </label>
                      <select
                        value={selectedSize.id}
                        onChange={(e) => {
                          const size = FRAME_SIZES.find(s => s.id === e.target.value);
                          if (size) setSelectedSize(size);
                        }}
                        className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-3 font-sans text-xs text-[#222222]"
                      >
                        {FRAME_SIZES.map((size) => (
                          <option key={size.id} value={size.id}>
                            {size.name} — Real-time Scale Ratio (starts at ₹{size.basePrice})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Double-matting check */}
                    <div className="mb-8">
                      <label className="font-mono text-[10px] uppercase tracking-widest text-gray-400 block mb-3">
                        3. Custom Matting Border Width
                      </label>
                      <div className="grid grid-cols-4 gap-2 text-center">
                        {(["None", "1inch", "2inch", "3inch"] as const).map((opt) => (
                          <button
                            key={opt}
                            onClick={() => setMattingOption(opt)}
                            className={`py-2 text-[10px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                              mattingOption === opt
                                ? "bg-[#222222] text-[#FAFAFA] border-[#222222]"
                                : "bg-[#FAFAFA] text-gray-500 border-[#EAEAEA] hover:border-gray-400"
                            }`}
                          >
                            {opt === "None" ? "None" : opt.replace("inch", " Inch")}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Price sheet breakdown */}
                    <div className="border-t border-[#F0F0F0] pt-6 space-y-2.5 text-xs">
                      <div className="flex justify-between text-[#222222]">
                        <span className="font-mono uppercase text-[9px] tracking-widest text-gray-400">Selected Frame style</span>
                        <span className="font-mono">₹{selectedFrame.basePrice}</span>
                      </div>
                      <div className="flex justify-between text-[#222222]">
                        <span className="font-mono uppercase text-[9px] tracking-widest text-gray-400">Scale factor sizing ({selectedSize.name})</span>
                        <span className="font-mono">₹{selectedSize.basePrice}</span>
                      </div>
                      <div className="flex justify-between text-[#222222]">
                        <span className="font-mono uppercase text-[9px] tracking-widest text-gray-400">Custom Double Matting</span>
                        <span className="font-mono">₹{getMattingPrice()}</span>
                      </div>
                      <div className="flex justify-between text-base font-bold text-[#222222] border-t border-dashed border-[#EAEAEA] pt-3">
                        <span className="font-serif">Calculated Estimate</span>
                        <span className="font-mono text-[#D6C7B0]">₹{totalPrice}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="mt-8 space-y-3 pt-6 border-t border-[#F0F0F0]">
                    {visualizerMessage && (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] p-3 text-center font-mono">
                        {visualizerMessage}
                      </div>
                    )}
                    
                    <button
                      onClick={() => handleAddFrameToBookings(selectedFrame, selectedSize, totalPrice, activeVisualizerPhoto)}
                      className="w-full bg-[#222222] text-white text-[10px] uppercase tracking-widest py-3.5 hover:bg-black transition-colors font-bold cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>Add Sized Frame to Booking List</span>
                    </button>

                    <button
                      onClick={() => {
                        const hasThisAlready = bookedFrames.some(bf => bf.frameStyleId === selectedFrame.id && bf.sizeId === selectedSize.id && bf.photo === activeVisualizerPhoto);
                        if (!hasThisAlready) {
                          // Silently add
                          const newBookedFrame = {
                            id: `bkframe-${Date.now()}`,
                            frameStyleId: selectedFrame.id,
                            frameName: selectedFrame.name,
                            sizeId: selectedSize.id,
                            sizeName: selectedSize.name,
                            price: totalPrice,
                            photo: activeVisualizerPhoto,
                            matting: mattingOption === "None" ? "No Matting" : `${mattingOption.replace("inch", " Inch")} Matting`,
                            created: new Date().toLocaleString()
                          };
                          setBookedFrames((prev) => [newBookedFrame, ...prev]);
                        }
                        setIsBookingModalOpen(true);
                      }}
                      className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 text-white text-[10px] uppercase tracking-widest py-3.5 hover:brightness-110 transition-all font-bold cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Sparkles className="h-4 w-4 text-[#D6C7B0]" />
                      <span>Book Instantly (₹{totalPrice})</span>
                    </button>

                    <button
                      onClick={handleDownloadPreview}
                      className="w-full border border-[#EAEAEA] text-gray-700 text-[10px] uppercase tracking-widest py-3 hover:bg-[#FAFAFA] hover:border-gray-400 transition-colors font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="h-4 w-4 text-gray-400" />
                      <span>Download Preview Layout</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Sizing, Bookings & Confirmed Orders Dashboard */}
              <div className="mt-16 border-t border-[#EAEAEA] pt-12 space-y-12">
                {/* 1. Pending bookings list */}
                {bookedFrames.length > 0 && (
                  <div>
                    <h3 className="font-serif text-lg text-[#222222] mb-6 flex items-center gap-2">
                      <Layers className="h-5 w-5 text-[#D6C7B0]" />
                      <span>Sized Frames in Booking List ({bookedFrames.length})</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {bookedFrames.map((item) => (
                        <div key={item.id} className="bg-white border border-[#EAEAEA] p-4 flex gap-4 items-center">
                          <img src={item.photo} alt="Booked frame composition" className="w-16 h-16 object-cover border border-[#EAEAEA]" />
                          <div className="flex-1 min-w-0">
                            <p className="font-sans text-xs font-bold text-gray-800 truncate">{item.frameName} Frame</p>
                            <p className="font-mono text-[9px] text-gray-400">{item.sizeName} Size · {item.matting}</p>
                            <p className="font-mono text-xs text-[#D6C7B0] mt-1 font-bold">₹{item.price}</p>
                          </div>
                          <button
                            onClick={() => handleRemoveBookedFrame(item.id)}
                            className="p-1.5 text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Remove frame"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 bg-[#FAFAFA] border border-[#EAEAEA] p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                      <div className="text-center sm:text-left">
                        <p className="text-xs text-gray-400 uppercase font-mono tracking-wider">Subtotal Booking value</p>
                        <h4 className="font-serif text-xl font-bold mt-1 text-gray-800">
                          ₹{bookedFrames.reduce((acc, curr) => acc + curr.price, 0)}
                        </h4>
                      </div>
                      <button
                        onClick={() => setIsBookingModalOpen(true)}
                        className="bg-gradient-to-r from-emerald-600 to-teal-700 hover:brightness-110 text-white font-mono text-[10px] uppercase tracking-widest px-8 py-3.5 font-bold cursor-pointer"
                      >
                        Proceed to Secure Checkout
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. Confirmed custom frame bookings */}
                {confirmedFrameBookings.length > 0 && (
                  <div className="space-y-6 pt-6 border-t border-[#F0F0F0]">
                    <div>
                      <h3 className="font-serif text-lg text-[#222222] flex items-center gap-2">
                        <Check className="h-5 w-5 text-emerald-600 border border-emerald-300 rounded-full p-0.5" />
                        <span>Confirmed Frame Bookings ({confirmedFrameBookings.length})</span>
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">These handcrafted pieces have been scheduled for custom mitered construction at our showroom.</p>
                    </div>

                    <div className="space-y-6">
                      {confirmedFrameBookings.map((order) => (
                        <div key={order.id} className="bg-white border border-[#EAEAEA] p-6 md:p-8 space-y-6">
                          {/* Order Header */}
                          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-[#F0F0F0]">
                            <div>
                              <p className="font-mono text-[9px] uppercase tracking-widest text-gray-400">Booking Reference</p>
                              <h4 className="font-sans text-sm font-bold text-gray-800 mt-1">LUM-FRM-{order.id}</h4>
                            </div>
                            <div>
                              <p className="font-mono text-[9px] uppercase tracking-widest text-gray-400 text-right sm:text-right">Order Date</p>
                              <p className="font-mono text-xs text-gray-500 mt-1 text-right">{order.created}</p>
                            </div>
                            <div>
                              <p className="font-mono text-[9px] uppercase tracking-widest text-gray-400 text-right">Production Status</p>
                              <span className="inline-block mt-1 bg-amber-50 border border-amber-200 text-amber-800 font-mono text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded">
                                Hand-Jointing Wood
                              </span>
                            </div>
                          </div>

                          {/* Order items */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {order.items.map((item: any) => (
                              <div key={item.id} className="flex gap-4 items-center bg-[#FAFAFA] p-3 border border-[#F0F0F0]">
                                <img src={item.photo} alt={item.frameName} className="h-12 w-12 object-cover border" />
                                <div>
                                  <h5 className="font-sans text-xs font-bold text-gray-800">{item.frameName} Frame</h5>
                                  <p className="font-mono text-[9px] text-gray-500">{item.sizeName} Size · {item.matting}</p>
                                  <p className="font-mono text-[10px] text-[#D6C7B0] font-bold mt-0.5">₹{item.price}</p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Order footer summary */}
                          <div className="pt-4 border-t border-[#F0F0F0] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                            <div className="text-gray-500 space-y-1">
                              <p><span className="font-bold">Patron:</span> {order.patronName} ({order.phone})</p>
                              <p><span className="font-bold">Logistics:</span> {order.deliveryType === "pickup" ? "Atelier Showroom Pickup" : `Transit Ship to Address: ${order.address}`}</p>
                            </div>
                            <div className="text-right">
                              <span className="font-mono text-[10px] uppercase text-gray-400 tracking-wider">Booked Value</span>
                              <p className="font-mono text-base text-[#D6C7B0] font-bold">₹{order.totalAmount}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* CUSTOM FRAME BOOKING PAGE */}
          {activeHash === "#bookings" && (
            <motion.div
              key="bookings"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24"
            >
              {/* Header section */}
              <div className="max-w-3xl mb-16">
                <div className="flex items-center gap-2 mb-4">
                  <span className="h-[1px] w-6 bg-[#D6C7B0]" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#D6C7B0] font-bold">
                    [ ATELIER HANDCRAFTED WOODWORKING ]
                  </span>
                </div>
                <h1 className="text-4xl md:text-5xl font-serif text-[#222222] tracking-tight leading-none mb-6">
                  Custom Frame Booking Atelier
                </h1>
                <p className="text-sm md:text-base text-gray-500 leading-relaxed">
                  Upload your personal photograph, check live mitered frame size metrics with physical dimensions, explore dynamic hand-finished moulding prices, and book your custom frames directly with our master carpentering lab.
                </p>
              </div>

              {/* Layout grid: Left Frame Customizer & Live Checker, Right Pricing and Booking Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                
                {/* Left Side: Frame Sizing Live Checker & Picture Workshop */}
                <div className="lg:col-span-6 space-y-8 bg-white border border-[#EAEAEA] p-6 md:p-8">
                  <div>
                    <h3 className="font-serif text-lg text-[#222222] mb-1">
                      1. Keep Your Picture & Preview
                    </h3>
                    <p className="text-[11px] text-gray-400 font-mono uppercase tracking-widest">
                      Visualize sizing instantly with your personal photo
                    </p>
                  </div>

                  {/* Photo Dropzone/Upload */}
                  <div>
                    {customPhotoName ? (
                      <div className="space-y-3">
                        <div className="relative border border-[#EAEAEA] p-3 bg-[#FAFAFA] flex flex-col items-center">
                          <span className="font-mono text-[9px] text-gray-400 uppercase tracking-widest mb-2 block text-center w-full truncate">
                            Active Custom Image: {customPhotoName}
                          </span>
                          <div className="relative group overflow-hidden max-w-[280px] w-full aspect-square border bg-white flex items-center justify-center p-4">
                            {/* Inner matted frame preview container */}
                            <div 
                              className="w-full h-full transition-all duration-300 relative flex items-center justify-center"
                              style={{
                                border: selectedFrame.borderStyle,
                                boxShadow: "rgba(0, 0, 0, 0.25) 0px 4px 12px",
                              }}
                            >
                              {/* Passepartout/Matting effect */}
                              <div 
                                className="w-full h-full bg-[#FCFAF5] flex items-center justify-center transition-all duration-300"
                                style={{
                                  borderColor: selectedFrame.innerBorderColor,
                                  padding: getMattingPadding()
                                }}
                              >
                                <img
                                  src={activeVisualizerPhoto}
                                  alt="Custom user composition"
                                  className="w-full h-full object-cover shadow-[inset_0_0_4px_rgba(0,0,0,0.15)]"
                                />
                              </div>
                            </div>
                          </div>
                          <div className="mt-3 flex items-center gap-4">
                            <span className="font-mono text-[9px] text-emerald-600 font-bold">
                              ✓ Live Visualizer Active
                            </span>
                            <button
                              onClick={() => fileInputRef.current?.click()}
                              className="font-mono text-[9px] uppercase tracking-widest text-[#D6C7B0] hover:text-[#222222] font-bold underline cursor-pointer"
                            >
                              Replace Photo
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-[#EAEAEA] hover:border-[#D6C7B0] bg-[#FAFAFA] p-8 text-center cursor-pointer transition-colors"
                      >
                        <Upload className="h-8 w-8 text-[#D6C7B0] mx-auto mb-3 animate-pulse" />
                        <span className="block font-sans text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Upload your photo
                        </span>
                        <span className="block font-mono text-[9px] text-gray-400 uppercase tracking-widest">
                          Drag & drop or click to browse image
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 2. Interactive Size Switcher (Check different sizes) */}
                  <div className="space-y-4 pt-6 border-t border-[#F0F0F0]">
                    <div>
                      <h4 className="font-sans text-xs font-bold text-gray-800 uppercase tracking-wider">
                        2. Select Photo Frame Size & Dimensions
                      </h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Different frame sizes offer diverse aspect scale structures and price variables
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {FRAME_SIZES.map((size) => {
                        const isSelected = selectedSize.id === size.id;
                        return (
                          <button
                            key={size.id}
                            onClick={() => setSelectedSize(size)}
                            className={`p-3.5 text-left border transition-all cursor-pointer flex flex-col justify-between ${
                              isSelected
                                ? "bg-[#222222] text-white border-[#222222] shadow-md"
                                : "bg-[#FAFAFA] border-[#EAEAEA] text-[#222222] hover:border-gray-400"
                            }`}
                          >
                            <div>
                              <span className="font-serif text-xs font-bold block">
                                {size.name} Sizing
                              </span>
                              <span className="font-mono text-[9px] block mt-1 uppercase tracking-widest opacity-80">
                                aspect ratio {size.ratio.toFixed(2)}
                              </span>
                            </div>
                            <span className="font-mono text-xs font-bold mt-2.5 block text-[#D6C7B0]">
                              + ₹{size.basePrice}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Style Moulding Selection */}
                  <div className="space-y-4 pt-6 border-t border-[#F0F0F0]">
                    <div>
                      <h4 className="font-sans text-xs font-bold text-gray-800 uppercase tracking-wider">
                        3. Choose Premium Wood Moulding Style
                      </h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Solid hand-finished materials from local sustainable forestry
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {FRAME_STYLES.map((style) => {
                        const isSelected = selectedFrame.id === style.id;
                        return (
                          <button
                            key={style.id}
                            onClick={() => setSelectedFrame(style)}
                            className={`p-3 text-left border transition-all cursor-pointer flex items-center gap-3 ${
                              isSelected
                                ? "bg-white border-[#D6C7B0] shadow-sm"
                                : "bg-[#FAFAFA] border-[#EAEAEA] hover:border-gray-400"
                            }`}
                          >
                            <div 
                              className={`h-6 w-6 rounded border shadow-inner flex-shrink-0 ${style.colorClass}`}
                            />
                            <div>
                              <span className="font-sans text-xs font-bold block text-gray-800">
                                {style.name}
                              </span>
                              <span className="font-mono text-[9px] text-gray-400 block uppercase tracking-widest">
                                ₹{style.basePrice} Base
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Side: Pricing Breakdown & Custom Actions Panel */}
                <div className="lg:col-span-6 space-y-8 lg:sticky lg:top-24">
                  
                  {/* Live Cost calculation sheet */}
                  <div className="bg-[#FFFDFB] border border-orange-100 p-6 md:p-8 space-y-6">
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-amber-700 block font-bold">
                      [ REAL-TIME ATELIER PRICE ESTIMATOR ]
                    </span>

                    <div className="space-y-4 text-xs text-gray-600">
                      <div className="flex justify-between">
                        <span>Selected Frame Style: <strong className="text-gray-800">{selectedFrame.name}</strong></span>
                        <span className="font-mono font-bold">₹{selectedFrame.basePrice}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Photo Frame Size: <strong className="text-gray-800">{selectedSize.name}</strong></span>
                        <span className="font-mono font-bold">₹{selectedSize.basePrice}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Custom Matting Border: <strong className="text-gray-800">{mattingOption === "None" ? "No Matting" : `${mattingOption.replace("inch", " Inch")} Matting`}</strong></span>
                        <span className="font-mono font-bold">₹{getMattingPrice()}</span>
                      </div>
                      <div className="border-t border-dashed border-gray-200 pt-4 flex justify-between text-base font-bold text-[#222222]">
                        <span className="font-serif text-lg">Total Frame Cost</span>
                        <span className="font-mono text-xl text-[#D6C7B0]">₹{totalPrice}</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-dashed border-gray-200 space-y-3">
                      {visualizerMessage && (
                        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] p-3 text-center font-mono">
                          {visualizerMessage}
                        </div>
                      )}

                      <button
                        onClick={() => handleAddFrameToBookings(selectedFrame, selectedSize, totalPrice, activeVisualizerPhoto)}
                        className="w-full bg-[#222222] text-[#FAFAFA] text-[10px] uppercase tracking-widest py-4 hover:bg-black transition-all font-bold flex items-center justify-center gap-2 cursor-pointer"
                      >
                        Add Sized Frame to Booking List
                      </button>

                      <button
                        onClick={() => {
                          const hasThisAlready = bookedFrames.some(bf => bf.frameStyleId === selectedFrame.id && bf.sizeId === selectedSize.id && bf.photo === activeVisualizerPhoto);
                          if (!hasThisAlready) {
                            const newBookedFrame = {
                              id: `bkframe-${Date.now()}`,
                              frameStyleId: selectedFrame.id,
                              frameName: selectedFrame.name,
                              sizeId: selectedSize.id,
                              sizeName: selectedSize.name,
                              price: totalPrice,
                              photo: activeVisualizerPhoto,
                              matting: mattingOption === "None" ? "No Matting" : `${mattingOption.replace("inch", " Inch")} Matting`,
                              created: new Date().toLocaleString()
                            };
                            setBookedFrames((prev) => [newBookedFrame, ...prev]);
                          }
                          setIsBookingModalOpen(true);
                        }}
                        className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 text-white text-[10px] uppercase tracking-widest py-4 hover:brightness-110 transition-all font-bold flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4 text-[#D6C7B0]" />
                        <span>Book Instantly (₹{totalPrice})</span>
                      </button>
                    </div>
                  </div>

                  {/* Pricing Comparison Sheet of sizes */}
                  <div className="bg-white border border-[#EAEAEA] p-6">
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#D6C7B0] block font-bold mb-4">
                      [ ATELIER FRAME SIZING MATRIX ]
                    </span>
                    <div className="space-y-3">
                      {FRAME_SIZES.map((size) => {
                        const framePrice = selectedFrame.basePrice + size.basePrice;
                        return (
                          <div 
                            key={size.id}
                            className={`flex justify-between items-center p-2.5 border ${
                              selectedSize.id === size.id ? "border-[#D6C7B0] bg-[#FAFAFA]" : "border-transparent"
                            }`}
                          >
                            <div>
                              <span className="block font-serif text-xs font-semibold text-[#222222]">{size.name} Frame size</span>
                              <span className="block font-mono text-[9px] text-gray-400 uppercase tracking-widest mt-0.5">aspect scale {size.ratio.toFixed(2)}</span>
                            </div>
                            <div className="text-right">
                              <span className="block font-mono text-xs font-bold text-[#D6C7B0]">₹{framePrice}</span>
                              <button
                                onClick={() => setSelectedSize(size)}
                                className="font-mono text-[8px] uppercase tracking-widest underline text-gray-400 hover:text-black mt-0.5 cursor-pointer block text-right"
                              >
                                Select Size
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Saved custom bookings list and inline form directly in the page */}
              {bookedFrames.length > 0 && (
                <div className="mt-20 border-t border-[#EAEAEA] pt-16 space-y-12 animate-fade-in">
                  <div>
                    <h3 className="font-serif text-2xl text-[#222222] mb-2 flex items-center gap-3">
                      <Layers className="h-6 w-6 text-[#D6C7B0]" />
                      <span>Custom Sized Frames Scheduled for Booking ({bookedFrames.length})</span>
                    </h3>
                    <p className="text-sm text-gray-400">These frames will be custom-built to your photo dimensions in our Visakhapatnam laboratory.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
                    {/* List of booked frames */}
                    <div className="md:col-span-7 space-y-4">
                      {bookedFrames.map((item) => (
                        <div key={item.id} className="bg-white border border-[#EAEAEA] p-4 flex gap-4 items-center shadow-sm">
                          <img src={item.photo} alt="Composition thumbnail" className="w-16 h-16 object-cover border" />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-sans text-sm font-bold text-gray-800">{item.frameName} Frame</h4>
                            <p className="font-mono text-[10px] text-gray-400 mt-1">{item.sizeName} Size · {item.matting}</p>
                            <p className="font-mono text-xs text-[#D6C7B0] font-bold mt-1">₹{item.price}</p>
                          </div>
                          <button
                            onClick={() => handleRemoveBookedFrame(item.id)}
                            className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Remove frame"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      ))}

                      <div className="bg-[#FAFAFA] border border-[#EAEAEA] p-6 text-right">
                        <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block">SUBTOTAL VALUE</span>
                        <span className="font-serif text-2xl font-bold text-gray-800 mt-1 block">
                          ₹{bookedFrames.reduce((acc, curr) => acc + curr.price, 0)}
                        </span>
                      </div>
                    </div>

                    {/* Inline checkout booking form */}
                    <div className="md:col-span-5 bg-white border border-[#EAEAEA] p-6 md:p-8 shadow-sm">
                      <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-6">
                        [ LOCK SIZING & CONTACT INFO ]
                      </span>

                      {frameBookingSuccess ? (
                        <div className="text-center py-6 space-y-4">
                          <div className="h-12 w-12 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                            <Sparkles className="h-6 w-6" />
                          </div>
                          <h4 className="font-serif text-xl text-emerald-800">Booking Confirmed!</h4>
                          <p className="text-xs text-gray-500 leading-relaxed">
                            Your custom frames have been registered. Our design associate will WhatsApp you within 2 hours to confirm woodwork grain specs.
                          </p>
                          <button
                            onClick={() => setFrameBookingSuccess(false)}
                            className="bg-[#222222] text-[#FAFAFA] text-[9px] uppercase tracking-widest px-4 py-2 hover:bg-black font-bold cursor-pointer"
                          >
                            Book More Frames
                          </button>
                        </div>
                      ) : (
                        <form onSubmit={handleCheckoutFrameBookings} className="space-y-4">
                          <div>
                            <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-1 font-bold">
                              Patron Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={frameBookingName}
                              onChange={(e) => setFrameBookingName(e.target.value)}
                              placeholder="e.g. Aditi Roy"
                              className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-2.5 text-xs text-[#222222]"
                            />
                          </div>

                          <div>
                            <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-1 font-bold">
                              WhatsApp Number *
                            </label>
                            <input
                              type="tel"
                              required
                              value={frameBookingPhone}
                              onChange={(e) => setFrameBookingPhone(e.target.value)}
                              placeholder="e.g. +91 98765 43210"
                              className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-2.5 text-xs text-[#222222]"
                            />
                          </div>

                          <div>
                            <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-1.5 font-bold">
                              Delivery Logistics
                            </label>
                            <select
                              value={frameBookingDelivery}
                              onChange={(e) => setFrameBookingDelivery(e.target.value as any)}
                              className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-2.5 text-xs text-[#222222]"
                            >
                              <option value="pickup">Showroom Pickup (Visakhapatnam)</option>
                              <option value="delivery">Secure Transit Delivery</option>
                            </select>
                          </div>

                          {frameBookingDelivery === "delivery" && (
                            <div>
                              <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-1 font-bold">
                                Delivery Address *
                              </label>
                              <textarea
                                rows={2}
                                required
                                value={frameBookingAddress}
                                onChange={(e) => setFrameBookingAddress(e.target.value)}
                                placeholder="Enter physical delivery coordinates..."
                                className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-2 text-xs text-[#222222] resize-none"
                              />
                            </div>
                          )}

                          <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 hover:brightness-110 text-white font-mono text-[9px] uppercase tracking-widest py-3 font-bold transition-all cursor-pointer"
                          >
                            Book Custom Sized Frames
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Confirmed Custom Bookings history list */}
              {confirmedFrameBookings.length > 0 && (
                <div className="mt-20 border-t border-[#EAEAEA] pt-16 space-y-8 animate-fade-in">
                  <div>
                    <h3 className="font-serif text-2xl text-[#222222] mb-1">
                      Your Confirmed Atelier Sizing Bookings
                    </h3>
                    <p className="text-xs text-gray-400">These handcrafted frames are scheduled for timber cutting and glass-mating</p>
                  </div>

                  <div className="space-y-6">
                    {confirmedFrameBookings.map((order) => (
                      <div key={order.id} className="bg-white border border-[#EAEAEA] p-6 space-y-6 shadow-sm">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-[#F0F0F0] text-xs">
                          <div>
                            <span className="font-mono text-[9px] text-gray-400 block uppercase">Booking reference</span>
                            <span className="font-sans font-bold text-gray-800">LUM-FRM-{order.id}</span>
                          </div>
                          <div>
                            <span className="font-mono text-[9px] text-gray-400 block uppercase">Date registered</span>
                            <span className="font-mono text-gray-600">{order.created}</span>
                          </div>
                          <div>
                            <span className="font-mono text-[9px] text-gray-400 block uppercase">Lab Status</span>
                            <span className="inline-block bg-emerald-50 text-emerald-800 border border-emerald-100 font-mono text-[8px] uppercase tracking-wider px-2 py-0.5 rounded">
                              Mitering Moldings
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {order.items.map((item: any) => (
                            <div key={item.id} className="flex gap-4 items-center p-3 bg-[#FAFAFA] border border-[#EAEAEA]">
                              <img src={item.photo} alt={item.frameName} className="h-10 w-10 object-cover border animate-fade-in" />
                              <div>
                                <h4 className="font-sans text-xs font-bold text-gray-800">{item.frameName} Frame</h4>
                                <p className="font-mono text-[9px] text-gray-400">{item.sizeName} Size · {item.matting}</p>
                                <p className="font-mono text-[9px] text-[#D6C7B0] font-bold">₹{item.price}</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="pt-4 border-t border-[#F0F0F0] flex flex-col sm:flex-row justify-between text-xs text-gray-500 gap-4">
                          <p>Patron: <strong>{order.patronName}</strong> ({order.phone}) · Logistics: <strong>{order.deliveryType === "pickup" ? "Atelier Showroom Pickup" : "Wooden-Crated shipping transit"}</strong></p>
                          <p className="font-bold text-gray-800 shrink-0">Total Booked: <span className="font-mono text-[#D6C7B0]">₹{order.totalAmount}</span></p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* CONTACT PAGE */}
          {activeHash === "#contact" && (
            <motion.div
              key="contact"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24"
            >
              {/* Modern asymmetric split-screen mapping */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                {/* Left side: Studio coordinates */}
                <div className="lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#D6C7B0] font-bold block mb-2">
                      [ ATELIER COORDINATES ]
                    </span>
                    <h1 className="text-4xl font-serif text-[#222222] tracking-tight leading-none mb-6">
                      Let's design <br />
                      your masterpiece.
                    </h1>
                    <p className="text-sm text-gray-500 leading-relaxed max-w-sm mb-10">
                      Submit a preferred callback slot. Our atelier concierge will review your project specs, framework choices, or fine-art availability within 2 business hours.
                    </p>

                    <div className="space-y-6">
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-[#D6C7B0] shrink-0 mt-0.5" />
                        <div className="text-xs">
                          <p className="font-bold text-gray-800">Lumina Studio Atelier</p>
                          <p className="text-gray-500 mt-0.5">Beach Road, Kirlampudi Layout,</p>
                          <p className="text-gray-500">Visakhapatnam, Andhra Pradesh, India</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Clock className="h-5 w-5 text-[#D6C7B0] shrink-0 mt-0.5" />
                        <div className="text-xs">
                          <p className="font-bold text-gray-800">Working Atelier Hours</p>
                          <p className="text-gray-500 mt-0.5">Monday – Sunday: 09:00 – 20:00 IST</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Phone className="h-5 w-5 text-[#D6C7B0] shrink-0 mt-0.5" />
                        <div className="text-xs">
                          <p className="font-bold text-gray-800">Direct Atelier Lines</p>
                          <a href="tel:+919390285197" className="block text-[#D6C7B0] font-mono font-bold mt-0.5 hover:underline">
                            +91 93902 85197
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Visual background element */}
                  <div className="mt-12 bg-[#FAFAFA] border border-[#EAEAEA] p-6 max-w-sm">
                    <span className="font-mono text-[9px] uppercase tracking-widest text-[#D6C7B0] block mb-2">
                      VISAKHAPATNAM SHOWROOM
                    </span>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      Our atelier welcomes walk-in patrons during standard hours to experience raw wood and metal moldings. Virtual scheduling is highly recommended for bridal editorial projects.
                    </p>
                  </div>
                </div>

                {/* Right side: Dynamic Callback Scheduler Form */}
                <div className="lg:col-span-7 bg-white border border-[#EAEAEA] p-8 md:p-10">
                  <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-6">
                    [ BESPOKE CONSULTATION FORM ]
                  </span>

                  {bookingSuccess ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-[#FAFAFA] border border-[#D6C7B0] p-8 text-center text-[#222222]"
                    >
                      <Sparkles className="h-10 w-10 text-[#D6C7B0] mx-auto mb-4" />
                      <h3 className="font-serif text-2xl mb-2">Consultation Scheduled Successfully</h3>
                      <p className="text-xs text-gray-500 leading-relaxed max-w-md mx-auto mb-6">
                        We have registered your fine-art callback query. One of our lead designers will dial your provided communication endpoint within 2 hours.
                      </p>
                      <button
                        onClick={() => setBookingSuccess(false)}
                        className="bg-[#222222] text-[#FAFAFA] text-[10px] uppercase tracking-widest px-6 py-3 hover:bg-black transition-colors font-semibold cursor-pointer"
                      >
                        Book Another Session
                      </button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleBookingSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Name */}
                        <div>
                          <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-2">
                            Your full name *
                          </label>
                          <input
                            type="text"
                            required
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            placeholder="e.g. Aditi Roy"
                            className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-3 text-xs text-[#222222]"
                          />
                        </div>

                        {/* Phone */}
                        <div>
                          <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-2">
                            WhatsApp Phone number *
                          </label>
                          <input
                            type="tel"
                            required
                            value={contactPhone}
                            onChange={(e) => setContactPhone(e.target.value)}
                            placeholder="e.g. +91 98765 43210"
                            className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-3 text-xs text-[#222222]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Email */}
                        <div>
                          <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-2">
                            Email address (Optional)
                          </label>
                          <input
                            type="email"
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            placeholder="e.g. aditi@example.com"
                            className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-3 text-xs text-[#222222]"
                          />
                        </div>

                        {/* Service interest */}
                        <div>
                          <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-2">
                            Service Interest Tiers
                          </label>
                          <select
                            value={contactService}
                            onChange={(e) => setContactService(e.target.value)}
                            className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-3 text-xs text-[#222222]"
                          >
                            <option value="Wedding Photography">Fine-Art Wedding Photography</option>
                            <option value="Pre-Wedding Shoots">Pre-Wedding Editorial Shoots</option>
                            <option value="Studio Portraits">Fine Art & Studio Portraits</option>
                            <option value="Custom Framing">Artisanal Custom Framing</option>
                            <option value="Editorial Event Coverage">Editorial Event Coverage</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Preferred date */}
                        <div>
                          <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-2">
                            Preferred Consultation Date *
                          </label>
                          <input
                            type="date"
                            required
                            value={contactDate}
                            onChange={(e) => setContactDate(e.target.value)}
                            className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-3 text-xs text-[#222222]"
                          />
                        </div>

                        {/* Preferred Time */}
                        <div>
                          <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-2">
                            Preferred callback slot (IST)
                          </label>
                          <select
                            value={contactTime}
                            onChange={(e) => setContactTime(e.target.value)}
                            className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-3 text-xs text-[#222222]"
                          >
                            <option value="10:00">10:00 AM – Morning Atelier</option>
                            <option value="13:00">01:00 PM – Midday Call</option>
                            <option value="16:00">04:00 PM – Evening Brief</option>
                            <option value="19:00">07:00 PM – Sunset Atelier</option>
                          </select>
                        </div>
                      </div>

                      {/* Custom notes */}
                      <div>
                        <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-2">
                          Project details & unique requirements
                        </label>
                        <textarea
                          rows={4}
                          value={contactNotes}
                          onChange={(e) => setContactNotes(e.target.value)}
                          placeholder="Please mention preferred frames, photography location requirements, or specific design notes..."
                          className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-3 text-xs text-[#222222] resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-[#222222] text-[#FAFAFA] text-[10px] uppercase tracking-widest py-4 hover:bg-black transition-colors font-bold cursor-pointer"
                      >
                        Schedule Free Studio Consultation
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Active Bookings section for client transparency */}
              {confirmedBookings.length > 0 && (
                <div className="mt-16 border-t border-[#EAEAEA] pt-12">
                  <h3 className="font-serif text-lg text-[#222222] mb-6 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-[#D6C7B0]" />
                    <span>Your Active Atelier Bookings</span>
                  </h3>
                  <div className="space-y-4">
                    {confirmedBookings.map((b) => (
                      <div key={b.id} className="bg-white border border-[#EAEAEA] p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <p className="font-sans text-xs font-bold text-gray-800">{b.service}</p>
                          <p className="font-mono text-[9px] text-gray-400 mt-1">
                            Patron: {b.name} ({b.phone}) · Registered: {b.created}
                          </p>
                          <p className="text-xs text-gray-500 mt-2 italic">"{b.notes}"</p>
                        </div>
                        <div className="bg-[#222222] text-white px-4 py-2 font-mono text-[9px] uppercase tracking-widest">
                          {b.date} @ {b.time === "10:00" ? "10:00 AM" : b.time === "13:00" ? "01:00 PM" : b.time === "16:00" ? "04:00 PM" : "07:00 PM"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Lumina AI Concierge Chatbot */}
      <Chatbot />

      {/* Elegant Editorial Footer */}
      <Footer onNavigate={navigateTo} />
    </div> {/* Close Right Main Content Panel */}

    {/* Secure Handcrafted Frame Booking Checkout Modal */}
    <AnimatePresence>
      {isBookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white border border-[#EAEAEA] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 flex flex-col shadow-2xl text-[#222222]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-[#F0F0F0] pb-4 mb-6">
              <div>
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#D6C7B0] font-bold block mb-1">
                  [ SECURE ATELIER CHECKOUT ]
                </span>
                <h3 className="font-serif text-2xl text-[#222222]">
                  Book Handcrafted Frames
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsBookingModalOpen(false);
                  setFrameBookingSuccess(false);
                }}
                className="h-10 w-10 flex items-center justify-center border border-[#EAEAEA] hover:border-black text-[#222222] transition-colors font-mono text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {frameBookingSuccess ? (
              <div className="text-center py-10 space-y-6">
                <div className="h-16 w-16 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <Sparkles className="h-8 w-8" />
                </div>
                <h4 className="font-serif text-3xl text-gray-800">Booking Confirmed!</h4>
                <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
                  Your bespoke frame order has been registered at our Visakhapatnam carpentry lab. One of our design associates will message you on WhatsApp within 2 hours to confirm wood grains, glass options, and pickup/transit scheduling.
                </p>
                <div className="bg-[#FAFAFA] border border-[#EAEAEA] p-4 max-w-sm mx-auto">
                  <p className="font-mono text-[9px] text-gray-400 uppercase">Your Booking Reference</p>
                  <p className="font-mono text-base text-[#222222] font-bold mt-1 tracking-wider">
                    LUM-FRM-{Math.floor(100000 + Math.random() * 900000)}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsBookingModalOpen(false);
                    setFrameBookingSuccess(false);
                  }}
                  className="bg-[#222222] text-[#FAFAFA] text-[10px] uppercase tracking-widest px-8 py-3.5 hover:bg-black transition-colors font-bold cursor-pointer"
                >
                  Return to Atelier
                </button>
              </div>
            ) : bookedFrames.length === 0 ? (
              <div className="text-center py-10 space-y-4">
                <p className="text-gray-500 text-sm">You have no active frame items selected for booking.</p>
                <button
                  onClick={() => {
                    setIsBookingModalOpen(false);
                    navigateTo("#visualizer");
                  }}
                  className="bg-[#222222] text-[#FAFAFA] text-[10px] uppercase tracking-widest px-6 py-3.5 hover:bg-black transition-colors font-bold cursor-pointer"
                >
                  Go to Frame Visualizer
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutFrameBookings} className="space-y-6">
                {/* Items list */}
                <div className="space-y-3">
                  <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block font-bold">
                    Items Scheduled for Custom Framing ({bookedFrames.length})
                  </span>
                  <div className="border border-[#EAEAEA] divide-y divide-[#EAEAEA] max-h-44 overflow-y-auto">
                    {bookedFrames.map((item) => (
                      <div key={item.id} className="flex gap-4 items-center p-3 bg-[#FAFAFA]">
                        <img src={item.photo} alt={item.frameName} className="h-12 w-12 object-cover border" />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-sans text-xs font-bold text-gray-800">{item.frameName} Frame</h5>
                          <p className="font-mono text-[9px] text-gray-400 mt-0.5">{item.sizeName} Size · {item.matting}</p>
                        </div>
                        <span className="font-mono text-xs font-bold text-[#D6C7B0] pr-2">₹{item.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Form fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-1.5 font-bold">
                      Patron Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={frameBookingName}
                      onChange={(e) => setFrameBookingName(e.target.value)}
                      placeholder="e.g. Aditi Roy"
                      className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-3 text-xs text-[#222222]"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-1.5 font-bold">
                      WhatsApp Contact *
                    </label>
                    <input
                      type="tel"
                      required
                      value={frameBookingPhone}
                      onChange={(e) => setFrameBookingPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-3 text-xs text-[#222222]"
                    />
                  </div>
                </div>

                {/* Delivery preference */}
                <div>
                  <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-2 font-bold">
                    Delivery Option
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFrameBookingDelivery("pickup")}
                      className={`py-3 text-[10px] font-mono uppercase tracking-widest border transition-colors cursor-pointer ${
                        frameBookingDelivery === "pickup"
                          ? "bg-[#222222] text-white border-[#222222] font-bold"
                          : "bg-[#FAFAFA] text-gray-500 border-[#EAEAEA] hover:border-gray-400"
                      }`}
                    >
                      Showroom Pickup
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrameBookingDelivery("delivery")}
                      className={`py-3 text-[10px] font-mono uppercase tracking-widest border transition-colors cursor-pointer ${
                        frameBookingDelivery === "delivery"
                          ? "bg-[#222222] text-white border-[#222222] font-bold"
                          : "bg-[#FAFAFA] text-gray-500 border-[#EAEAEA] hover:border-gray-400"
                      }`}
                    >
                      Secure Shipping Delivery
                    </button>
                  </div>
                </div>

                {frameBookingDelivery === "delivery" && (
                  <div>
                    <label className="font-mono text-[9px] uppercase tracking-widest text-gray-400 block mb-1.5 font-bold">
                      Delivery Address *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={frameBookingAddress}
                      onChange={(e) => setFrameBookingAddress(e.target.value)}
                      placeholder="Enter physical address for secure wooden-crate transit shipping..."
                      className="w-full bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-3 text-xs text-[#222222] resize-none"
                    />
                  </div>
                )}

                {/* Summary row */}
                <div className="flex justify-between items-center pt-4 border-t border-[#EAEAEA] text-[#222222]">
                  <span className="font-serif text-lg font-bold">Total Custom Value</span>
                  <span className="font-mono text-xl text-[#D6C7B0] font-bold">
                    ₹{bookedFrames.reduce((acc, curr) => acc + curr.price, 0)}
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 hover:brightness-110 text-white font-mono text-[10px] uppercase tracking-widest py-4 transition-colors font-bold cursor-pointer"
                >
                  Submit Booking & Lock Sizing Price
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  </div>
);
}
