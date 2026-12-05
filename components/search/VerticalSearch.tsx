"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const CATEGORIES = [
  "Lipsticks",
  "Face Serums",
  "Sunscreens",
  "Fragrances",
];

export default function SmartSearch() {
  const [index, setIndex] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  // Rotate categories every 3 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % CATEGORIES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Determine if we should show the animated placeholder
  const showPlaceholder = !inputValue && !isFocused;

  return (
    <div className="relative w-full max-w-md group">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 z-20 group-focus-within:text-pink-500 transition-colors" />
      
      <Input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="pl-10 pr-4 py-4 border-pink-100 rounded-full bg-gray-50/50 focus-visible:ring-pink-500 focus-visible:bg-white transition-all"
      />

      {/* Animated Placeholder Layer */}
      <div className="absolute left-10 top-0 h-full flex items-center pointer-events-none overflow-hidden select-none">
        <AnimatePresence mode="wait">
          {showPlaceholder && (
            <motion.p
              key={CATEGORIES[index]}
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -15, opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="text-sm text-gray-400 italic"
            >
              {CATEGORIES[index]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}