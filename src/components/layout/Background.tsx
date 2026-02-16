"use client";

export default function Background() {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none bg-black" aria-hidden>
      {/* Pure black background - no glows, no gradients */}
    </div>
  );
}
