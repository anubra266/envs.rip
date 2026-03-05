"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { decrypt } from "@/lib/crypto";
import { CopyButton } from "@/components/CopyButton";

type Status = "loading" | "success" | "burned" | "error";

export default function ReceivePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [status, setStatus] = useState<Status>("loading");
  const [plaintext, setPlaintext] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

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

        const { ciphertext, iv } = await res.json();
        const decrypted = await decrypt(ciphertext, iv, hash);

        setPlaintext(decrypted);
        setStatus("success");

        window.history.replaceState(null, "", `/s/${id}`);
      } catch (err) {
        setStatus("error");
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to decrypt secret"
        );
      }
    };

    fetchAndDecrypt();
  }, [id]);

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
