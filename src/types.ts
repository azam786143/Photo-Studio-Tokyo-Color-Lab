export interface PortfolioItem {
  id: string;
  title: string;
  category: "Weddings" | "Portraits" | "Editorial" | "Framing";
  imageUrl: string;
  location: string;
  date: string;
  camera: string;
  lens: string;
  settings: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  startingPrice: string;
  imageUrl: string;
  features: string[];
}

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  rating: number;
  content: string;
  project: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
}

export interface FrameStyle {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  colorClass: string; // Tailwind background or border classes
  borderStyle: string; // CSS inline style for frame border visualizer
  innerBorderColor: string; // For matting
}

export interface FrameSize {
  id: string;
  name: string;
  ratio: number; // aspect ratio width/height
  basePrice: number;
  displaySize: string; // CSS sizing helper
}
