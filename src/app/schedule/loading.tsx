export default function ScheduleLoading() {
  return (
    <div className="min-h-screen bg-black px-6 py-24">
      <div className="max-w-[1400px] mx-auto">
        <div className="h-8 w-48 bg-[#111111] rounded-lg animate-pulse mb-4" />
        <div className="h-4 w-80 bg-[#0a0a0a] rounded-lg animate-pulse mb-12" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, col) => (
            <div key={col} className="rounded-2xl bg-[#060606] border border-[#111111] p-6 space-y-4">
              <div className="h-5 w-24 bg-[#111111] rounded animate-pulse mb-4" />
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-12 h-16 bg-[#111111] rounded-lg animate-pulse shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-3/4 bg-[#0a0a0a] rounded animate-pulse" />
                    <div className="h-2.5 w-1/2 bg-[#080808] rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
