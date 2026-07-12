import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquare, X, Send, Sparkles, User, HelpCircle } from "lucide-react";
import { Message } from "../types";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init-msg",
      role: "assistant",
      text: "Greetings. Welcome to Lumina Studio. I am your concierge. How may I customize our fine-art photography services or assist with your bespoke museum-grade custom framing needs today?",
      timestamp: new Date(),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestionChips = [
    "What custom frame styles do you offer?",
    "Tell me about wedding photography packages.",
    "Where is the studio located?",
    "How does the Frame Visualizer work?",
  ];

  // Auto-scroll to bottom when messages list changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      // Prepare message history to match server/Gemini roles
      // server expects { role: "user" | "model", parts: [{ text: string }] }
      const serverPayload = [...messages, userMsg].map((msg) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.text }],
      }));

      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: serverPayload }),
      });

      if (!response.ok) {
        throw new Error("Concierge API failed to connect.");
      }

      const data = await response.json();

      const assistantMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        text: data.text || "I apologize, but I encountered an issue while processing your request.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMsg: Message = {
        id: `msg-err-${Date.now()}`,
        role: "assistant",
        text: "I do apologize, but there seems to be a connection issue with our atelier concierge service right now. Please feel free to reach our team directly at +91 9390285197.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      sendMessage(input);
    }
  };

  return (
    <>
      {/* Floating Chat Launcher (Symmetrical with WhatsApp on the other side) */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="group flex h-14 w-14 items-center justify-center bg-[#222222] text-[#D6C7B0] shadow-xl hover:bg-[#D6C7B0] hover:text-[#222222] transition-all duration-300 hover:scale-105 border border-[#EAEAEA]/10 cursor-pointer"
          title="Lumina Concierge"
        >
          <Sparkles className="h-6 w-6 animate-pulse" />
        </button>
      </div>

      {/* Slide-out Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="fixed bottom-24 right-6 z-40 flex h-[550px] w-[380px] flex-col border border-[#EAEAEA] bg-[#FAFAFA] shadow-[0_20px_50px_rgba(0,0,0,0.15)] text-[#222222] max-sm:right-4 max-sm:left-4 max-sm:w-auto max-sm:h-[calc(100vh-120px)]"
          >
            {/* Header */}
            <div className="flex h-16 items-center justify-between border-b border-[#EAEAEA] bg-[#222222] px-5 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center bg-[#333333] border border-[#D6C7B0]/20 text-[#D6C7B0]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-sans text-xs uppercase tracking-[0.2em] font-bold">
                    LUMINA CONCIERGE
                  </h3>
                  <p className="font-mono text-[8px] uppercase tracking-wider text-[#D6C7B0]">
                    AI Studio Assistant
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#D6C7B0]/20 text-[#222222] border border-[#EAEAEA]">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] p-3.5 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#222222] text-[#FAFAFA]"
                        : "bg-white border border-[#EAEAEA] text-[#222222]"
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <span
                      className={`block font-mono text-[8px] mt-1.5 ${
                        msg.role === "user" ? "text-gray-400 text-right" : "text-gray-400 text-left"
                      }`}
                    >
                      {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  {msg.role === "user" && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#222222] text-[#D6C7B0]">
                      <User className="h-3.5 w-3.5" />
                    </div>
                  )}
                </div>
              ))}

              {/* Typing Indicator */}
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#D6C7B0]/20 text-[#222222] border border-[#EAEAEA]">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <div className="bg-white border border-[#EAEAEA] p-3.5 max-w-[80%] text-xs">
                    <div className="flex gap-1.5 items-center py-1">
                      <span className="block h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="block h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="block h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length === 1 && (
              <div className="px-5 pb-3 pt-2 bg-[#FAFAFA] border-t border-[#EAEAEA]/50">
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-gray-500 mb-2">
                  <HelpCircle className="h-3 w-3" /> Quick Inquiries
                </span>
                <div className="flex flex-wrap gap-2">
                  {suggestionChips.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => sendMessage(chip)}
                      className="text-[10px] bg-white border border-[#EAEAEA] hover:border-[#D6C7B0] hover:bg-[#FAFAFA] px-2.5 py-1.5 text-[#222222] transition-colors text-left font-sans cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Bar */}
            <div className="border-t border-[#EAEAEA] bg-white p-3.5 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask our atelier concierge..."
                disabled={isLoading}
                className="flex-1 bg-[#FAFAFA] border border-[#EAEAEA] focus:border-[#D6C7B0] focus:outline-none px-4 py-2.5 text-xs text-[#222222] disabled:opacity-50"
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={isLoading || !input.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#222222] text-[#D6C7B0] hover:bg-[#D6C7B0] hover:text-[#222222] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
