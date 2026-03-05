import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "envs.rip — Self-destructing .env sharing",
  description:
    "Share environment variables securely. Zero-knowledge encryption. One-time links that self-destruct after viewing.",
  icons: {
    icon: "/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-zinc-950 text-zinc-100`}
      >
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-white/5">
            <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2">
                <Image src="/logo.svg" alt="envs.rip" width={28} height={28} />
                <span className="text-xl font-bold tracking-tight text-white font-[family-name:var(--font-geist-sans)]">
                  envs<span className="text-red-500">.rip</span>
                </span>
              </Link>
              <span className="text-xs text-zinc-500 hidden sm:block font-[family-name:var(--font-geist-mono)]">
                zero-knowledge secret sharing
              </span>
            </div>
          </header>

          <main className="flex-1 flex items-start justify-center">
            <div className="w-full max-w-3xl mx-auto px-6 py-12">
              {children}
            </div>
          </main>

          <footer className="border-t border-white/5 py-6">
            <div className="max-w-3xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
              <span>
                Encryption happens entirely in your browser. The key never
                touches our servers.
              </span>
            </div>
          </footer>
        </div>
        <Analytics />
      </body>
    </html>
  );
}
