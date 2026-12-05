// components/home/category-bar-skeleton.tsx
export function CategoryBarSkeleton() {
  return (
    <div className="w-full bg-white py-4 border-b border-gray-50 overflow-hidden">
      <div className="flex px-4 gap-6 max-w-7xl mx-auto">
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} className="flex flex-col items-center flex-shrink-0 animate-pulse">
            <div className="w-16 h-12 md:w-20 md:h-16 rounded-2xl bg-gray-200" />
            <div className="h-2 w-12 bg-gray-200 mt-3 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}