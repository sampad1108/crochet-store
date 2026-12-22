"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Archive, Eye, EyeOff, Pencil, Plus } from "lucide-react";
import type {
  BouquetColorOption,
  BouquetComponentType,
  DbBouquetComponent,
} from "@/types/database";
import {
  archiveBouquetComponentAction,
  saveBouquetComponentAction,
  saveBouquetStudioSettingsAction,
  toggleBouquetComponentAction,
} from "@/app/admin/bouquet-studio/actions";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Dialog } from "@/components/ui/Dialog";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice, cn } from "@/lib/utils";

const TYPE_OPTIONS: { value: BouquetComponentType; label: string }[] = [
  { value: "flower", label: "Flower Stem" },
  { value: "foliage", label: "Foliage / Filler" },
  { value: "wrapper", label: "Wrapping Paper" },
  { value: "ribbon", label: "Ribbon" },
  { value: "addon", label: "Add-on" },
];

export function BouquetStudioAdminClient({
  components,
  initialSettings,
}: {
  components: DbBouquetComponent[];
  initialSettings: {
    bouquet_studio_enabled: boolean;
    bouquet_min_stems: number;
    bouquet_max_stems: number;
  };
}) {
  const router = useRouter();
  const { pushToast } = useStore();
  const [activeTab, setActiveTab] = useState<"all" | BouquetComponentType>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DbBouquetComponent | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<DbBouquetComponent | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  // Studio global settings
  const [studioEnabled, setStudioEnabled] = useState(
    initialSettings.bouquet_studio_enabled
  );
  const [minStems, setMinStems] = useState(
    String(initialSettings.bouquet_min_stems)
  );
  const [maxStems, setMaxStems] = useState(
    String(initialSettings.bouquet_max_stems)
  );
  const [savingSettings, setSavingSettings] = useState(false);

  // Component modal state
  const [componentType, setComponentType] =
    useState<BouquetComponentType>("flower");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [storagePath, setStoragePath] = useState("");
  const [transparentImageUrl, setTransparentImageUrl] = useState("");
  const [transparentStoragePath, setTransparentStoragePath] = useState("");
  const [priceRupees, setPriceRupees] = useState("199");
  const [colors, setColors] = useState<BouquetColorOption[]>([]);
  const [isAvailable, setIsAvailable] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);

  const filtered = useMemo(() => {
    if (activeTab === "all") return components;
    return components.filter((c) => c.component_type === activeTab);
  }, [components, activeTab]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    const res = await saveBouquetStudioSettingsAction({
      bouquet_studio_enabled: studioEnabled,
      bouquet_min_stems: Number(minStems) || 1,
      bouquet_max_stems: Number(maxStems) || 24,
    });
    setSavingSettings(false);
    if (res.error) {
      pushToast({ title: "Save failed", description: res.error, tone: "blush" });
      return;
    }
    pushToast({ title: "Bouquet Studio settings saved", tone: "sage" });
    router.refresh();
  };

  const openNew = () => {
    setEditing(null);
    setComponentType(activeTab === "all" ? "flower" : activeTab);
    setName("");
    setDescription("");
    setImageUrl("");
    setStoragePath("");
    setTransparentImageUrl("");
    setTransparentStoragePath("");
    setPriceRupees("199");
    setColors([{ name: "Dusty Blush", hex: "#EAC3C8" }]);
    setIsAvailable(true);
    setIsVisible(true);
    setSortOrder(components.length + 1);
    setModalOpen(true);
  };

  const openEdit = (item: DbBouquetComponent) => {
    setEditing(item);
    setComponentType(item.component_type);
    setName(item.name);
    setDescription(item.description ?? "");
    setImageUrl(item.image_url ?? "");
    setStoragePath(item.storage_path ?? "");
    setTransparentImageUrl(item.transparent_image_url ?? "");
    setTransparentStoragePath(item.transparent_storage_path ?? "");
    setPriceRupees(String(Math.round(item.price_paise / 100)));
    setColors(
      Array.isArray(item.available_colors) ? item.available_colors : []
    );
    setIsAvailable(item.is_available);
    setIsVisible(item.is_visible);
    setSortOrder(item.sort_order);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveBouquetComponentAction({
      id: editing?.id,
      component_type: componentType,
      name,
      description,
      image_url: imageUrl,
      storage_path: storagePath,
      transparent_image_url: transparentImageUrl,
      transparent_storage_path: transparentStoragePath,
      available_colors: colors,
      price_rupees: Number(priceRupees) || 0,
      is_available: isAvailable,
      is_visible: isVisible,
      sort_order: sortOrder,
    });
    setSaving(false);

    if (res.error) {
      pushToast({ title: "Save failed", description: res.error, tone: "blush" });
      return;
    }

    pushToast({
      title: editing ? "Component updated" : "Component added",
      description: name,
      tone: "sage",
    });
    setModalOpen(false);
    router.refresh();
  };

  const handleArchive = async () => {
    if (!archiveTarget) return;
    setSaving(true);
    const res = await archiveBouquetComponentAction(archiveTarget.id);
    setSaving(false);
    setArchiveTarget(null);

    if (res.error) {
      pushToast({ title: "Archive failed", description: res.error, tone: "blush" });
      return;
    }
    pushToast({ title: "Component archived", tone: "sage" });
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
            Bouquet Studio Manager
          </h1>
          <p className="mt-1 text-sm text-[var(--text-cocoa)]">
            Manage flower stems, transparent preview assets, wrapping papers,
            ribbons, and stem limits.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 bg-[var(--text-mocha)] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] hover:bg-[#3A2B26]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Component</span>
        </button>
      </div>

      {/* Global Bouquet Studio Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="grid gap-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-4 sm:grid-cols-4 sm:items-end"
      >
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={studioEnabled}
            onChange={(e) => setStudioEnabled(e.target.checked)}
          />
          <span>Enable Bouquet Studio</span>
        </label>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.12em]">
            Min Stems
          </label>
          <input
            type="number"
            min="1"
            value={minStems}
            onChange={(e) => setMinStems(e.target.value)}
            className="mt-1 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.12em]">
            Max Stems
          </label>
          <input
            type="number"
            min="1"
            value={maxStems}
            onChange={(e) => setMaxStems(e.target.value)}
            className="mt-1 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-1.5 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={savingSettings}
          className="border border-[var(--border-strong)] bg-[var(--bg-cream)] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] hover:bg-[var(--bg-linen)]"
        >
          {savingSettings ? "Saving..." : "Save Studio Settings"}
        </button>
      </form>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[{ value: "all" as const, label: "All" }, ...TYPE_OPTIONS].map(
          (tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={cn(
                "border px-3.5 py-2 text-xs font-medium transition-colors",
                activeTab === tab.value
                  ? "border-[var(--text-mocha)] bg-[var(--text-mocha)] text-[var(--bg-ivory)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
              )}
            >
              {tab.label}
            </button>
          )
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-10 text-center">
          <p className="font-editorial text-2xl text-[var(--text-mocha)]">
            No bouquet components yet
          </p>
          <p className="mt-2 text-sm text-[var(--text-cocoa)]">
            Add crochet flower stems, wrappers, and ribbons to activate the
            interactive Bouquet Studio.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-ivory)]"
            >
              <div>
                <div className="relative aspect-[4/3] w-full bg-[var(--bg-cream)]">
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      sizes="340px"
                      className="object-contain p-2"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
                      No image
                    </div>
                  )}
                  <span className="absolute left-2.5 top-2.5 bg-[var(--bg-ivory)]/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]">
                    {item.component_type}
                  </span>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
                      {item.name}
                    </h2>
                    <span className="text-sm font-semibold tabular-nums">
                      {item.price_paise === 0
                        ? "Included"
                        : formatPrice(item.price_paise)}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-[var(--text-cocoa)]">
                    {item.is_available ? "Available" : "Out of Stock"} ·{" "}
                    {item.is_visible ? "Visible" : "Hidden"}
                    {item.transparent_image_url ? " · Transparent PNG" : ""}
                  </p>

                  {Array.isArray(item.available_colors) &&
                    item.available_colors.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.available_colors.map((c) => (
                          <span
                            key={c.name}
                            className="inline-flex items-center gap-1 border border-[var(--border-hairline)] px-2 py-0.5 text-[10px]"
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: c.hex }}
                            />
                            <span>{c.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-[var(--border-hairline)] p-3">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 border border-[var(--border-strong)] py-2 text-xs font-medium hover:bg-[var(--bg-cream)]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await toggleBouquetComponentAction(item.id, {
                      is_visible: !item.is_visible,
                    });
                    router.refresh();
                  }}
                  aria-label="Toggle visibility"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[var(--border-strong)] hover:bg-[var(--bg-cream)]"
                >
                  {item.is_visible ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setArchiveTarget(item)}
                  aria-label="Archive component"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[var(--border-strong)] text-[#9E4A4A]"
                >
                  <Archive className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Bouquet Component" : "Add Bouquet Component"}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4 p-6">
          <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
            {editing ? `Edit ${editing.name}` : "Add Bouquet Component"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                Type
              </label>
              <select
                value={componentType}
                onChange={(e) =>
                  setComponentType(e.target.value as BouquetComponentType)
                }
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
              >
                {TYPE_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Crochet Rose"
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                Price per Stem / Option (₹)
              </label>
              <input
                type="number"
                min="0"
                value={priceRupees}
                onChange={(e) => setPriceRupees(e.target.value)}
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                Display Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Short Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Hand-stitched combed cotton bloom"
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2 border border-[var(--border-hairline)] bg-[var(--bg-white-soft)] p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.12em]">
                Available Colors
              </p>
              <button
                type="button"
                onClick={() =>
                  setColors((prev) => [...prev, { name: "", hex: "#EAC3C8" }])
                }
                className="text-xs underline"
              >
                + Add Color
              </button>
            </div>
            {colors.map((c, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="color"
                  value={c.hex}
                  onChange={(e) =>
                    setColors((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, hex: e.target.value } : item
                      )
                    )
                  }
                  className="h-8 w-10 border border-[var(--border-hairline)]"
                />
                <input
                  type="text"
                  value={c.name}
                  onChange={(e) =>
                    setColors((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, name: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Color name (e.g., Dusty Blush)"
                  className="flex-1 border border-[var(--border-strong)] px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setColors((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-xs text-[#9E4A4A]"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] mb-1.5">
                Card Photo
              </label>
              <MediaUploader
                folder="bouquet"
                accept="image"
                label="Upload card photo"
                onUploaded={(files) => {
                  if (files[0]) {
                    setImageUrl(files[0].publicUrl);
                    setStoragePath(files[0].storagePath);
                  }
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] mb-1.5">
                Transparent Preview PNG (Optional)
              </label>
              <MediaUploader
                folder="bouquet/transparent"
                accept="image"
                checkTransparency
                label="Upload transparent PNG/WebP"
                onUploaded={(files) => {
                  if (files[0]) {
                    setTransparentImageUrl(files[0].publicUrl);
                    setTransparentStoragePath(files[0].storagePath);
                  }
                }}
              />
            </div>
          </div>

          <div className="flex gap-6 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
              />
              <span>In stock / available</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isVisible}
                onChange={(e) => setIsVisible(e.target.checked)}
              />
              <span>Visible on storefront</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="border border-[var(--border-strong)] px-4 py-2 text-xs uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[var(--text-mocha)] px-5 py-2 text-xs font-medium uppercase text-[var(--bg-ivory)]"
            >
              {saving ? "Saving..." : "Save Component"}
            </button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
        loading={saving}
        title="Archive Component?"
        description={`Archive "${archiveTarget?.name}"? It will be hidden from the Bouquet Studio.`}
        confirmLabel="Archive"
      />
    </div>
  );
}
