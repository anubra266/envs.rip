"use client";

import { useState } from "react";
import { encrypt } from "@/lib/crypto";
import { CopyButton } from "@/components/CopyButton";
import { ExpirySelector } from "@/components/ExpirySelector";

export default function CreatePage() {
  const [content, setContent] = useState("");
  const [expiresIn, setExpiresIn] = useState(86400);
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!content.trim()) {
      setError("Please paste some content first");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { ciphertext, iv, key } = await encrypt(content);

      const res = await fetch("/api/secret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ciphertext, iv, expiresIn }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to store secret");
      }

      const { id } = await res.json();
      const url = `${window.location.origin}/s/${id}#${key}`;
      setGeneratedUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setContent("");
    setGeneratedUrl("");
    setError("");
  };

  if (generatedUrl) {
    return (
      <div className="animate-fade-in space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
            Secret encrypted &amp; stored
          </div>
          <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-geist-sans)]">
            Your secure link is ready
          </h1>
          <p className="text-sm text-zinc-400">
            This link will work <strong className="text-zinc-300">exactly once</strong>. After the recipient opens it, the
            secret is permanently deleted.
          </p>
        </div>

        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-red-500/20 to-orange-500/20 rounded-xl blur-sm opacity-75 group-hover:opacity-100 transition-opacity" />
          <div className="relative bg-zinc-900 border border-white/10 rounded-xl p-4">
            <p className="text-xs text-zinc-500 mb-2 font-[family-name:var(--font-geist-mono)]">
              One-time link
            </p>
            <code className="block text-sm text-zinc-200 break-all font-[family-name:var(--font-geist-mono)] leading-relaxed">
              {generatedUrl}
            </code>
          </div>
        </div>

        <div className="flex gap-3">
          <CopyButton text={generatedUrl} label="Copy link" />
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all duration-200 cursor-pointer"
          >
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
                d="M12 4v16m8-8H4"
              />
            </svg>
            Create another
          </button>
        </div>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-zinc-900/50 border border-white/5 text-xs text-zinc-500">
          <svg
            className="w-4 h-4 text-zinc-600 shrink-0 mt-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <span>
            The decryption key is embedded in the URL fragment (#) and never
            sent to our servers. Only someone with this exact link can decrypt
            the content.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white font-[family-name:var(--font-geist-sans)]">
          Share secrets that{" "}
          <span className="text-red-500">self-destruct</span>
        </h1>
        <p className="text-zinc-400 text-sm leading-relaxed max-w-lg">
          Paste your <code className="text-zinc-300 bg-white/5 px-1.5 py-0.5 rounded font-[family-name:var(--font-geist-mono)]">.env</code> file
          or any sensitive text. We&apos;ll generate a one-time link that
          burns after reading.
        </p>
      </div>

      <div className="space-y-4">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-red-500/10 to-orange-500/10 rounded-xl blur-sm opacity-0 group-focus-within:opacity-100 transition-opacity" />
          <textarea
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setError("");
            }}
            placeholder={`DB_HOST=localhost\nDB_PASSWORD=supersecret\nAPI_KEY=sk-...\nSTRIPE_SECRET=whsec_...`}
            rows={10}
            className="relative w-full bg-zinc-900 border border-white/10 rounded-xl p-4 text-sm text-zinc-200 placeholder:text-zinc-600 font-[family-name:var(--font-geist-mono)] resize-none focus:border-white/20 transition-colors leading-relaxed"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs text-zinc-500 font-medium uppercase tracking-wider">
            Expires after
          </label>
          <ExpirySelector value={expiresIn} onChange={setExpiresIn} />
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
            {error}
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading || !content.trim()}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 glow-pulse cursor-pointer"
        >
          {loading ? (
            <>
              <svg
                className="w-4 h-4 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Encrypting...
            </>
          ) : (
            <>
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
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              Generate secure link
            </>
          )}
        </button>
      </div>
    </div>
  );
}
