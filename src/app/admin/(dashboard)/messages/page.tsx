import { prisma } from "@/lib/prisma";
import { MessageRowActions } from "@/components/admin/message-row-actions";
import { cn } from "@/lib/utils";

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <h1 className="mb-8 font-serif text-3xl font-semibold text-ink">Contact Messages</h1>

      <div className="flex flex-col gap-3">
        {messages.map((m) => (
          <div key={m.id} className={cn("rounded-sm border border-border bg-white p-5", !m.isRead && "border-l-4 border-l-terracotta")}>
            <div className="mb-2 flex items-center justify-between">
              <div>
                <span className="text-sm font-medium">{m.name}</span>
                <span className="ml-2 text-xs text-muted">{m.email}</span>
              </div>
              <span className="text-xs text-muted">{m.createdAt.toLocaleString()}</span>
            </div>
            {m.subject && <div className="mb-1 text-sm text-muted">Subject: {m.subject}</div>}
            <p className="mb-3 text-sm leading-relaxed">{m.message}</p>
            <MessageRowActions id={m.id} isRead={m.isRead} />
          </div>
        ))}
        {messages.length === 0 && (
          <div className="rounded-sm border border-border bg-white p-10 text-center text-muted">No messages yet.</div>
        )}
      </div>
    </div>
  );
}
