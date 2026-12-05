// components/home/deal-timer.tsx
"use client";

import { useState, useEffect } from "react";

export function DealTimer({ expiryDate }: { expiryDate: Date }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const difference = expiryDate.getTime() - now.getTime();

      if (difference <= 0) {
        clearInterval(timer);
      } else {
        setTimeLeft({
          hours: Math.floor(difference / (1000 * 60 * 60)),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiryDate]);

  return (
    <div className="flex gap-1.5 items-center">
      <span className="text-[10px] font-bold text-gray-500 uppercase mr-1">Grab within:</span>
      <div className="flex gap-1 text-white font-mono text-xs">
        <span className="text-pink-600  py-0.5 rounded-md min-w-6 text-center">
          {timeLeft.hours.toString().padStart(2, "0")}
        </span>
        <span className="text-pink-600 font-bold">:</span>
        <span className="text-pink-600 py-0.5 rounded-md min-w-6 text-center">
          {timeLeft.minutes.toString().padStart(2, "0")}
        </span>
        <span className="text-pink-600 font-bold">:</span>
        <span className="text-pink-600 py-0.5 rounded-md min-w-6 text-center">
          {timeLeft.seconds.toString().padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}