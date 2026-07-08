"use client";

import { useRouter } from "next/navigation";

export function MessageRowActions({ id, isRead }: { id: string; isRead: boolean }) {
  const router = useRouter();

  async function toggleRead() {
    await fetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: !isRead }),
    });
    router.refresh();
  }

  async function remove() {
    if (!confirm("Delete this message?")) return;
    await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="flex justify-end gap-3">
      <button onClick={toggleRead} className="cursor-pointer border-none bg-transparent text-xs text-ink underline">
        Mark as {isRead ? "unread" : "read"}
      </button>
      <button onClick={remove} className="cursor-pointer border-none bg-transparent text-xs text-red-600 underline">
        Delete
      </button>
    </div>
  );
}
