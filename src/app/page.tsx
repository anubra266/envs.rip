"use client";

import { useState } from "react";
import { encrypt, encryptWithPassphrase } from "@/lib/crypto";
import { CopyButton } from "@/components/CopyButton";
import { ExpirySelector } from "@/components/ExpirySelector";

export default function CreatePage() {
  const [content, setContent] = useState("");
  const [expiresIn, setExpiresIn] = useState(86400);
  const [passphrase, setPassphrase] = useState("");
  const [showPassphrase, setShowPassphrase] = useState(false);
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
      const usePassphrase = passphrase.length > 0;

      const encrypted = usePassphrase
        ? await encryptWithPassphrase(content, passphrase)
        : await encrypt(content);

      const body: Record<string, unknown> = {
        ciphertext: encrypted.ciphertext,
        iv: encrypted.iv,
        expiresIn,
      };
      if (usePassphrase && "salt" in encrypted) {
        body.salt = encrypted.salt;
        body.hasPassphrase = true;
      }

      const res = await fetch("/api/secret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to store secret");
      }

      const { id } = await res.json();
      const url = `${window.location.origin}/s/${id}#${encrypted.key}`;
      setGeneratedUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setContent("");
    setPassphrase("");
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

        {passphrase ? (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300/80">
            <svg
              className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
              />
            </svg>
            <span>
              This secret is <strong className="text-amber-200">passphrase-protected</strong>.
              Share the passphrase separately — the recipient will need both the link and the passphrase to decrypt.
            </span>
          </div>
        ) : (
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
        )}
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

        <div className="space-y-2">
          <label className="text-xs text-zinc-500 font-medium uppercase tracking-wider">
            Passphrase protection <span className="normal-case tracking-normal text-zinc-600">(optional)</span>
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">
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
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
            </div>
            <input
              type={showPassphrase ? "text" : "password"}
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Optional — recipients will need this to decrypt"
              className="w-full bg-zinc-900 border border-white/10 rounded-lg pl-10 pr-10 py-2.5 text-sm text-zinc-200 placeholder:text-zinc-600 font-[family-name:var(--font-geist-mono)] focus:border-white/20 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassphrase(!showPassphrase)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              {showPassphrase ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
          {passphrase && (
            <p className="text-xs text-zinc-600">
              Share this passphrase separately — the recipient will need it in addition to the link.
            </p>
          )}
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
