"use client";

import { MESSAGE_STATUS, type MessageStatusValue } from "@/lib/types/cms";
import { Archive, Mail, MailOpen, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  deleteMessageAction,
  updateMessageStatusAction,
} from "@/app/admin/messages/actions";
import { ActionFeedback } from "@/components/admin/ActionFeedback";
import {
  AdminPageHeader,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { cn } from "@/lib/utils";

export interface MessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  body: string;
  status: MessageStatusValue;
  createdAt: string;
}

export function MessagesManager({ items }: { items: MessageRecord[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ success?: string; error?: string }>({});

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | MessageStatusValue>("ALL");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [selectedId, setSelectedId] = useState<string | null>(
    items[0]?.id ?? null
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((m) => {
        if (statusFilter !== "ALL" && m.status !== statusFilter) return false;
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          (m.subject ?? "").toLowerCase().includes(q) ||
          m.body.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        sortOrder === "oldest"
          ? a.createdAt.localeCompare(b.createdAt)
          : b.createdAt.localeCompare(a.createdAt)
      );
  }, [items, search, statusFilter, sortOrder]);

  const selectedMessage =
    filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null;

  const handleStatusChange = (id: string, status: MessageStatusValue) => {
    setFeedback({});
    startTransition(async () => {
      const res = await updateMessageStatusAction(id, status);
      if (res.ok) {
        setFeedback({ success: res.message });
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader
        indexLabel="08 / Messages"
        title="Contact Inbox"
        description="Read incoming visitor messages, mark read or unread, archive, or remove entries."
      />

      <ActionFeedback success={feedback.success} error={feedback.error} />

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-[6px] border border-border-subtle bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            aria-label="Search messages"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender, email, subject..."
            className="min-h-[40px] w-full rounded-[6px] border border-border-subtle bg-[#111111] pl-9 pr-3 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter messages by status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | MessageStatusValue)
            }
            className="min-h-[40px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 text-xs font-medium uppercase tracking-[0.12em] text-secondary"
          >
            <option value="ALL">All Status</option>
            <option value={MESSAGE_STATUS.UNREAD}>UNREAD</option>
            <option value={MESSAGE_STATUS.READ}>READ</option>
            <option value={MESSAGE_STATUS.ARCHIVED}>ARCHIVED</option>
          </select>

          <select
            aria-label="Sort messages"
            value={sortOrder}
            onChange={(e) =>
              setSortOrder(e.target.value as "newest" | "oldest")
            }
            className="min-h-[40px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 text-xs font-medium uppercase tracking-[0.12em] text-secondary"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[8px] border border-border-subtle bg-surface p-10 text-center text-sm text-muted">
          No messages found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* List */}
          <div className="divide-y divide-border-subtle overflow-hidden rounded-[8px] border border-border-subtle bg-surface lg:col-span-5">
            {filtered.map((msg) => {
              const isSelected = selectedMessage?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => setSelectedId(msg.id)}
                  className={cn(
                    "w-full space-y-1.5 p-4 text-left transition-colors",
                    isSelected
                      ? "bg-surface-hover"
                      : "hover:bg-surface-hover/50"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-primary">
                      {msg.name}
                    </span>
                    <StatusBadge status={msg.status} />
                  </div>
                  <p className="truncate text-xs text-accent">
                    {msg.subject || "(No subject)"}
                  </p>
                  <p className="truncate text-xs text-muted">{msg.email}</p>
                  <p className="text-[11px] text-muted">
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail Panel */}
          {selectedMessage ? (
            <div className="flex flex-col justify-between space-y-6 rounded-[8px] border border-border-subtle bg-surface p-6 lg:col-span-7">
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
                  <div className="space-y-1">
                    <StatusBadge status={selectedMessage.status} />
                    <h2 className="pt-1 font-display text-2xl font-semibold text-primary">
                      {selectedMessage.subject || "(No subject)"}
                    </h2>
                    <p className="text-sm text-secondary">
                      From{" "}
                      <span className="font-medium text-primary">
                        {selectedMessage.name}
                      </span>{" "}
                      &lt;{selectedMessage.email}&gt;
                    </p>
                    <p className="text-xs text-muted">
                      Received:{" "}
                      {new Date(selectedMessage.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="whitespace-pre-wrap rounded-[6px] border border-border-subtle bg-[#111111] p-5 text-sm leading-relaxed text-primary">
                  {selectedMessage.body}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
                <div className="flex flex-wrap gap-2">
                  {selectedMessage.status !== MESSAGE_STATUS.READ ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        handleStatusChange(
                          selectedMessage.id,
                          MESSAGE_STATUS.READ
                        )
                      }
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-accent/40 bg-accent/15 px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent hover:text-[#111111]"
                    >
                      <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark Read</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        handleStatusChange(
                          selectedMessage.id,
                          MESSAGE_STATUS.UNREAD
                        )
                      }
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-secondary hover:text-primary"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark Unread</span>
                    </button>
                  )}

                  {selectedMessage.status !== MESSAGE_STATUS.ARCHIVED ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        handleStatusChange(
                          selectedMessage.id,
                          MESSAGE_STATUS.ARCHIVED
                        )
                      }
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-secondary hover:text-primary"
                    >
                      <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Archive</span>
                    </button>
                  ) : null}
                </div>

                <ConfirmDeleteButton
                  itemName={`message from ${selectedMessage.name}`}
                  onConfirm={async () => {
                    const res = await deleteMessageAction(selectedMessage.id);
                    if (res.ok) {
                      setFeedback({ success: res.message });
                      setSelectedId(null);
                      router.refresh();
                    } else {
                      setFeedback({ error: res.error });
                    }
                  }}
                />
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
