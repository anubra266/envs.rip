import Link from "next/link";

export default function BurnedPage() {
  return (
    <div className="animate-fade-in space-y-6 text-center py-12">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-900 border border-white/10 text-3xl">
        🔥
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-geist-sans)]">
          This secret has already been viewed
        </h1>
        <p className="text-zinc-400 text-sm max-w-md mx-auto">
          This was a one-time secret. It has been viewed and permanently
          deleted from our servers. There is no way to recover it.
        </p>
      </div>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-red-600 hover:bg-red-500 transition-colors"
      >
        Need to share another secret? Create one
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14 5l7 7m0 0l-7 7m7-7H3"
          />
        </svg>
      </Link>
    </div>
  );
}
