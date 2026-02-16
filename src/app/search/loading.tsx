export default function SearchLoading() {
  return (
    <div className="min-h-screen bg-black px-6 py-24">
      <div className="max-w-[1400px] mx-auto">
        <div className="h-12 w-full max-w-xl bg-[#111111] rounded-2xl animate-pulse mb-12" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[2/3] bg-[#111111] rounded-xl animate-pulse" />
              <div className="h-3 w-3/4 bg-[#0a0a0a] rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
