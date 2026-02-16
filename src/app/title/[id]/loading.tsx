export default function TitleLoading() {
  return (
    <div className="min-h-screen bg-black">
      {/* Backdrop skeleton */}
      <div className="h-[50vh] bg-[#060606] animate-pulse" />
      <div className="max-w-[1400px] mx-auto px-6 -mt-32 relative z-10">
        <div className="flex gap-8">
          <div className="w-[200px] h-[300px] bg-[#111111] rounded-2xl animate-pulse shrink-0" />
          <div className="flex-1 space-y-4 pt-8">
            <div className="h-8 w-2/3 bg-[#111111] rounded-lg animate-pulse" />
            <div className="h-4 w-1/3 bg-[#0a0a0a] rounded animate-pulse" />
            <div className="h-4 w-full bg-[#080808] rounded animate-pulse" />
            <div className="h-4 w-3/4 bg-[#080808] rounded animate-pulse" />
            <div className="flex gap-3 mt-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-10 w-28 bg-[#111111] rounded-full animate-pulse" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
