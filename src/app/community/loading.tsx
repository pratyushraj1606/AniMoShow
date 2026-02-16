export default function CommunityLoading() {
  return (
    <div className="min-h-screen bg-black px-6 py-24">
      <div className="max-w-[1200px] mx-auto">
        <div className="h-8 w-40 bg-[#111111] rounded-lg animate-pulse mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 bg-[#111111] rounded-xl animate-pulse" />
            ))}
          </div>
          <div className="lg:col-span-3 rounded-2xl bg-[#060606] border border-[#111111] p-6 space-y-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-[#111111] animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 bg-[#0a0a0a] rounded animate-pulse" />
                  <div className="h-3 w-3/4 bg-[#080808] rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
