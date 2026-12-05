import { Ticket } from "lucide-react";

export function CouponBanner() {
  return (
    <div className="py-4 md:py-20 bg-white">
      <div className="relative w-full bg-linear-to-r from-[#FF69B4] to-[#E91E63] rounded-xl overflow-hidden flex items-center justify-between p-3 md:p-5 text-white shadow-lg">
        {/* Left: Discount Info */}
        <div className="flex items-center gap-3">
          <div className="bg-yellow-200/20 p-2 rounded-lg rotate-3">
            <Ticket className="w-8 h-8 text-yellow-300 fill-current" />
          </div>
          <div>
            <h2 className="text-lg md:text-2xl font-black italic tracking-tighter">
              GET EXTRA 15% OFF
            </h2>
            <p className="text-[10px] md:text-xs font-medium opacity-90">
              On Your 1st Purchase
            </p>
          </div>
        </div>

        {/* Right: Code Info */}
        <div className="flex flex-col items-end">
          <div className="bg-white text-pink-600 px-3 py-1 rounded-full text-[10px] md:text-xs font-bold shadow-sm">
            USE CODE: <span className="text-black ml-1">NEW15</span>
          </div>
          <span className="text-[8px] opacity-60 mt-1 uppercase">T&C Apply</span>
        </div>
      </div>
    </div>
  );
}