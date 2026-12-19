"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ChangeEvent } from "react";
import type { CurrentUser } from "@/lib/auth-schema";
import { resizeAvatar } from "@/lib/resize-avatar";
import { Avatar } from "./avatar";

export function AvatarUpload({ user }: { user: CurrentUser }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const busy = uploading || refreshing;

  async function upload(file: File) {
    let photo: Blob;
    try {
      photo = await resizeAvatar(file);
    } catch {
      setError("無法讀取這張照片，請換一張 JPG 或 PNG");
      return;
    }

    try {
      const response = await fetch("/api/avatar", {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: photo,
      });
      if (response.status === 401) {
        window.location.replace("/login");
        return;
      }
      if (!response.ok) {
        setError((await response.json()).error);
        return;
      }
      // 重新讀取使用者資料，所有顯示大頭照的地方會一起更新
      startRefresh(() => router.refresh());
    } catch {
      setError("連線失敗，請稍後再試");
    }
  }

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // 讓使用者可以再選同一張
    if (!file) return;
    setError("");
    setUploading(true);
    await upload(file);
    setUploading(false);
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        aria-label={user.avatarUrl ? "更換大頭照" : "上傳大頭照"}
        className="rounded-full disabled:opacity-50"
      >
        <Avatar user={user} size={96} />
      </button>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="min-h-11 rounded-full border border-foreground/25 px-5 text-[0.9375rem] font-medium active:bg-track disabled:opacity-50"
      >
        {busy ? "上傳中…" : user.avatarUrl ? "更換大頭照" : "上傳大頭照"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        aria-label="選擇大頭照"
        className="hidden"
      />
      {error && (
        <p role="alert" className="text-center text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
