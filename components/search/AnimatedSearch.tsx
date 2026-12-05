"use client";

import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const CATEGORIES = [
  "Search for Lipsticks...",
  "Search for Face Serums...",
  "Search for Sunscreen...",
  "Search for Luxury Fragrances...",
  "Search for Hair Care...",
];

export default function AnimatedSearch() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(150);

  useEffect(() => {
    const activeWord = CATEGORIES[currentIdx];
    
    const handleTyping = () => {
      if (!isDeleting) {
        // Typing out
        setDisplayText(activeWord.substring(0, displayText.length + 1));
        setTypingSpeed(100);

        if (displayText === activeWord) {
          // Pause at the end of the word
          setTimeout(() => setIsDeleting(true), 2000);
        }
      } else {
        // Deleting
        setDisplayText(activeWord.substring(0, displayText.length - 1));
        setTypingSpeed(50);

        if (displayText === "") {
          setIsDeleting(false);
          setCurrentIdx((prev) => (prev + 1) % CATEGORIES.length);
        }
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [displayText, isDeleting, currentIdx, typingSpeed]);

  return (
    <div className="relative w-full max-w-md group">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 group-focus-within:text-pink-500 transition-colors" />
      <Input
        type="text"
        placeholder={displayText}
        className="pl-10 pr-4 py-6 border-pink-100 rounded-full bg-gray-50/50 focus-visible:ring-pink-500 focus-visible:bg-white transition-all italic text-gray-500"
      />
    </div>
  );
}