import Link from "next/link";

export default function ExpiredPage() {
  return (
    <div className="animate-fade-in space-y-6 text-center py-12">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-900 border border-white/10 text-3xl">
        ⏰
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-geist-sans)]">
          This link has expired
        </h1>
        <p className="text-zinc-400 text-sm max-w-md mx-auto">
          The secret associated with this link has expired and been
          automatically deleted. Secrets are removed after their expiry
          window passes.
        </p>
      </div>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-red-600 hover:bg-red-500 transition-colors"
      >
        Create a new secret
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
