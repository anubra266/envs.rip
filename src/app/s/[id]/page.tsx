"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { decrypt, decryptInnerLayer } from "@/lib/crypto";
import { CopyButton } from "@/components/CopyButton";

type Status =
  | "loading"
  | "passphrase_required"
  | "decrypting"
  | "success"
  | "burned"
  | "error";

export default function ReceivePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [status, setStatus] = useState<Status>("loading");
  const [plaintext, setPlaintext] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [innerPayload, setInnerPayload] = useState("");
  const [salt, setSalt] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [passphraseError, setPassphraseError] = useState("");

  useEffect(() => {
    const fetchAndDecrypt = async () => {
      try {
        const hash = window.location.hash.slice(1);
        if (!hash) {
          setStatus("error");
          setErrorMsg("No decryption key found in URL");
          return;
        }

        const res = await fetch(`/api/secret/${id}`);

        if (res.status === 404) {
          setStatus("burned");
          return;
        }

        if (!res.ok) {
          throw new Error("Failed to fetch secret");
        }

        const data = await res.json();
        const outerPlaintext = await decrypt(data.ciphertext, data.iv, hash);

        window.history.replaceState(null, "", `/s/${id}`);

        if (data.hasPassphrase) {
          setInnerPayload(outerPlaintext);
          setSalt(data.salt);
          setStatus("passphrase_required");
          return;
        }

        setPlaintext(outerPlaintext);
        setStatus("success");
      } catch (err) {
        setStatus("error");
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to decrypt secret"
        );
      }
    };

    fetchAndDecrypt();
  }, [id]);

  const handlePassphraseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase) {
      setPassphraseError("Please enter the passphrase");
      return;
    }

    setPassphraseError("");
    setStatus("decrypting");

    try {
      const decrypted = await decryptInnerLayer(innerPayload, passphrase, salt);
      setPlaintext(decrypted);
      setStatus("success");
    } catch {
      setPassphraseError("Wrong passphrase. Please try again.");
      setStatus("passphrase_required");
    }
  };

  if (status === "loading") {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center py-20 gap-4">
        <div className="relative">
          <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-red-500 animate-spin" />
        </div>
        <p className="text-sm text-zinc-400">Decrypting secret...</p>
      </div>
    );
  }

  if (status === "passphrase_required" || status === "decrypting") {
    return (
      <div className="animate-fade-in space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-900 border border-white/10">
            <svg
              className="w-8 h-8 text-zinc-400"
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
          <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-geist-sans)]">
            Passphrase required
          </h1>
          <p className="text-zinc-400 text-sm max-w-md mx-auto">
            This secret is protected with a passphrase. Enter it below to
            decrypt the content.
          </p>
        </div>

        <form onSubmit={handlePassphraseSubmit} className="space-y-4">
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
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <input
              type={showPassphrase ? "text" : "password"}
              value={passphrase}
              onChange={(e) => {
                setPassphrase(e.target.value);
                setPassphraseError("");
              }}
              placeholder="Enter passphrase"
              autoFocus
              disabled={status === "decrypting"}
              className="w-full bg-zinc-900 border border-white/10 rounded-lg pl-10 pr-10 py-3 text-sm text-zinc-200 placeholder:text-zinc-600 font-[family-name:var(--font-geist-mono)] focus:border-white/20 transition-colors disabled:opacity-50"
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

          {passphraseError && (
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
              {passphraseError}
            </div>
          )}

          <button
            type="submit"
            disabled={status === "decrypting" || !passphrase}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
          >
            {status === "decrypting" ? (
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
                Decrypting...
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
                    d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"
                  />
                </svg>
                Decrypt secret
              </>
            )}
          </button>
        </form>
      </div>
    );
  }

  if (status === "burned") {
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
            This link was a one-time secret. It has already been viewed and
            permanently deleted from our servers.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-red-600 hover:bg-red-500 transition-colors"
        >
          Share a new secret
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

  if (status === "error") {
    return (
      <div className="animate-fade-in space-y-6 text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20">
          <svg
            className="w-8 h-8 text-red-400"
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
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-geist-sans)]">
            Something went wrong
          </h1>
          <p className="text-zinc-400 text-sm">{errorMsg}</p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-red-600 hover:bg-red-500 transition-colors"
        >
          Go home
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
        <svg
          className="w-5 h-5 text-amber-400 shrink-0 mt-0.5"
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
        <div>
          <p className="text-sm font-medium text-amber-300">
            This secret has been revealed and permanently deleted
          </p>
          <p className="text-xs text-amber-400/60 mt-1">
            This content cannot be retrieved again. Copy it now if you need
            it.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-white font-[family-name:var(--font-geist-sans)]">
            Decrypted secret
          </h1>
          <CopyButton text={plaintext} label="Copy" />
        </div>
        <div className="relative">
          <pre className="bg-zinc-900 border border-white/10 rounded-xl p-4 text-sm text-zinc-200 font-[family-name:var(--font-geist-mono)] overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">
            {plaintext}
          </pre>
        </div>
      </div>

      <div className="pt-4 border-t border-white/5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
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
          Share another secret
        </Link>
      </div>
    </div>
  );
}
