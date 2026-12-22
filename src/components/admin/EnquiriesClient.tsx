"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { DbEnquiry, EnquiryStatus } from "@/types/database";
import { updateEnquiryAction } from "@/app/admin/enquiries/actions";
import { Dialog } from "@/components/ui/Dialog";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/utils";

const STATUS_OPTIONS: { value: EnquiryStatus; label: string }[] = [
  { value: "enquiry_initiated", label: "Enquiry initiated" },
  { value: "contact_received", label: "Contact received" },
  { value: "confirmed", label: "Confirmed" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export function EnquiriesClient({ enquiries }: { enquiries: DbEnquiry[] }) {
  const router = useRouter();
  const { pushToast } = useStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");
  const [selected, setSelected] = useState<DbEnquiry | null>(null);
  const [nextStatus, setNextStatus] = useState<EnquiryStatus>("enquiry_initiated");
  const [ownerNotes, setOwnerNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (channelFilter !== "all" && e.channel !== channelFilter) return false;
      if (q) {
        const match =
          e.enquiry_ref.toLowerCase().includes(q) ||
          (e.customer_notes ?? "").toLowerCase().includes(q) ||
          (e.gift_message ?? "").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [enquiries, search, statusFilter, channelFilter]);

  const openDetail = (enq: DbEnquiry) => {
    setSelected(enq);
    setNextStatus(enq.status);
    setOwnerNotes(enq.owner_notes ?? "");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    const res = await updateEnquiryAction(
      selected.id,
      selected.status,
      nextStatus,
      ownerNotes
    );
    setSaving(false);

    if (res.error) {
      pushToast({ title: "Update failed", description: res.error, tone: "blush" });
      return;
    }

    pushToast({
      title: "Enquiry updated",
      description: `${selected.enquiry_ref} marked as ${nextStatus.replaceAll("_", " ")}`,
      tone: "sage",
    });
    setSelected(null);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-6">
        <h1 className="font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
          Enquiries
        </h1>
        <p className="mt-1 text-sm text-[var(--text-cocoa)]">
          Track WhatsApp &amp; Instagram order enquiries. An initiated enquiry is
          not a confirmed order until you manually verify and confirm it.
        </p>
      </div>

      <div className="grid gap-3 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference ID or notes..."
            className="w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
        >
          <option value="all">All Channels</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="instagram">Instagram</option>
          <option value="custom_form">Custom Form</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-10 text-center">
          <p className="font-editorial text-2xl text-[var(--text-mocha)]">
            No enquiries yet
          </p>
          <p className="mt-2 text-sm text-[var(--text-cocoa)]">
            When customers initiate WhatsApp or Instagram enquiries (with
            server-side persistence enabled), they will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((enq) => (
            <div
              key={enq.id}
              className="flex flex-col justify-between gap-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--text-mocha)]">
                    {enq.enquiry_ref}
                  </span>
                  <span className="border border-[var(--border-hairline)] bg-[var(--bg-cream)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em]">
                    {enq.status.replaceAll("_", " ")}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--text-cocoa)]">
                    via {enq.channel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-cocoa)]">
                  {enq.enquiry_items?.length ?? 0} item(s) · Est.{" "}
                  {formatPrice(enq.estimated_total_paise)} ·{" "}
                  {new Date(enq.created_at).toLocaleString("en-IN")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openDetail(enq)}
                className="self-start border border-[var(--border-strong)] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] hover:bg-[var(--bg-cream)] sm:self-center"
              >
                View &amp; Update
              </button>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.enquiry_ref || "Enquiry Details"}
        maxWidthClass="max-w-xl"
      >
        {selected && (
          <form onSubmit={handleSave} className="space-y-5 p-6">
            <div>
              <p className="font-mono text-xs text-[var(--text-cocoa)]">
                {selected.enquiry_ref} · {selected.channel.toUpperCase()}
              </p>
              <h2 className="mt-1 font-editorial text-2xl text-[var(--text-mocha)]">
                Enquiry Snapshot
              </h2>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] bg-[var(--bg-white-soft)] p-3 text-xs">
              {(selected.enquiry_items ?? []).map((item) => (
                <div key={item.id} className="py-2 first:pt-0 last:pb-0">
                  <div className="flex justify-between font-medium text-[var(--text-mocha)]">
                    <span>
                      {item.product_title_snapshot} × {item.quantity}
                    </span>
                    <span>{formatPrice(item.line_total_paise)}</span>
                  </div>
                  {item.variant_snapshot && (
                    <p className="text-[var(--text-cocoa)]">
                      Variant: {item.variant_snapshot}
                    </p>
                  )}
                  {item.customization_snapshot_json && (
                    <p className="italic text-[var(--text-cocoa)]">
                      {JSON.stringify(item.customization_snapshot_json)}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {selected.gift_message && (
              <p className="text-xs text-[var(--text-cocoa)]">
                <strong>Gift Message:</strong> {selected.gift_message}
              </p>
            )}
            {selected.customer_notes && (
              <p className="text-xs text-[var(--text-cocoa)]">
                <strong>Customer Notes:</strong> {selected.customer_notes}
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                Enquiry Status
              </label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as EnquiryStatus)}
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                Owner Private Notes
              </label>
              <textarea
                rows={3}
                value={ownerNotes}
                onChange={(e) => setOwnerNotes(e.target.value)}
                placeholder="Payment confirmed via UPI, dispatch date..."
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="border border-[var(--border-strong)] px-4 py-2 text-xs uppercase"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[var(--text-mocha)] px-5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--bg-ivory)]"
              >
                {saving ? "Saving..." : "Save Update"}
              </button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
