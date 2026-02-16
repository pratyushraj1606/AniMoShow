// Client-side error handling utilities

export function logAPIError(source: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[${source}] API Error:`, message);
  
  // You could integrate with error tracking services here (Sentry, etc.)
}

export function showErrorToast(message: string): void {
  // Simple toast notification
  if (typeof window === "undefined") return;
  
  const toast = document.createElement("div");
  toast.className = "fixed bottom-4 right-4 z-[9999] bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-[13px] text-red-300 max-w-sm shadow-lg backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2 duration-300";
  toast.textContent = message;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "An unexpected error occurred";
}
