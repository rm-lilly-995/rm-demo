// components/home/deal-skeleton.tsx
export function DealSkeleton() {
  return (
    <div className="py-8 bg-white animate-pulse">
      <div className="flex justify-between px-4 mb-6">
        <div className="space-y-2">
          <div className="h-6 w-48 bg-gray-200 rounded" />
          <div className="h-3 w-32 bg-gray-100 rounded" />
        </div>
      </div>
      <div className="flex gap-4 px-4 overflow-hidden">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex-shrink-0 w-[160px] h-[250px] bg-gray-50 rounded-2xl border border-gray-100" />
        ))}
      </div>
    </div>
  );
}