import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-white mb-2">404</h1>
        <p className="text-sm text-[#a0a0a0] mb-6 max-w-xs mx-auto">
          This page doesn&apos;t exist. Let&apos;s get you back.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-black"
        >
          <ArrowLeft className="h-4 w-4" />
          Home
        </Link>
      </div>
    </div>
  );
}
