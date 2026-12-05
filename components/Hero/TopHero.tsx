"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Star } from "lucide-react";
import Image from "next/image";

export default function TopHero() {
  return (
    <section className="relative min-h-[90vh] w-full overflow-hidden bg-[#FAF9F6]">
      <div className="container mx-auto grid lg:grid-cols-2 min-h-[90vh] items-center px-6 py-12 gap-12">
        
        {/* Left Content: Typography and CTA */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="z-10 flex flex-col space-y-8"
        >
          <div className="inline-flex items-center space-x-2 bg-pink-50 px-3 py-1 rounded-full text-pink-600 text-sm font-semibold w-fit">
            <Star className="w-4 h-4 fill-current" />
            <span>2026 Beauty Award Winner</span>
          </div>

          <h1 className="text-6xl md:text-8xl font-serif tracking-tight text-gray-900 leading-[0.9]">
            Radiance <br />
            <span className="text-pink-500 italic">Redefined.</span>
          </h1>

          <p className="max-w-[450px] text-lg text-gray-600 leading-relaxed">
            Experience clinical-grade skincare that feels like a spa day. 
            Clean ingredients, vegan formulas, and visible results in 14 days.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button className="h-14 px-8 bg-black text-white rounded-full hover:bg-gray-800 transition-all text-lg group">
              Shop the Collection
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button variant="outline" className="h-14 px-8 border-gray-200 rounded-full text-lg">
              Take the Quiz
            </Button>
          </div>
        </motion.div>

        {/* Right Content: Immersive Imagery */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative aspect-square lg:aspect-auto h-full w-full"
        >
          {/* Main Hero Image */}
          <div className="relative h-full w-full overflow-hidden rounded-3xl shadow-2xl">
            <Image
              src="/hero-beauty.jpg" // Add a high-res photo of a model or product
              alt="Premium Skincare"
              fill
              className="object-cover transition-transform duration-10000 hover:scale-110"
              priority
            />
          </div>

          {/* Floating Aesthetic Element (Badge) */}
          <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl hidden md:block"
          >
            <p className="text-3xl font-bold text-gray-900">98%</p>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Natural Ingredients</p>
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}