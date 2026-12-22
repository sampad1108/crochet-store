"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import type { DbCategory, DbProduct } from "@/types/database";
import { STORE_CONFIG } from "@/config/store";
import {
  saveProductAction,
  type ProductEditorPayload,
} from "@/app/admin/products/actions";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { useStore } from "@/components/providers/StoreProvider";

interface MediaDraft {
  media_type: "image" | "video";
  storage_path: string;
  public_url: string;
  alt_text: string;
  is_primary: boolean;
}

interface VariantDraft {
  name: string;
  price_override_rupees: string;
  in_stock: boolean;
}

interface CustomizationDraft {
  label: string;
  field_type: "text" | "select" | "swatch";
  optionsText: string;
  additional_price_rupees: string;
  is_required: boolean;
}

export function ProductEditorClient({
  product,
  categories,
}: {
  product?: DbProduct | null;
  categories: DbCategory[];
}) {
  const router = useRouter();
  const { pushToast } = useStore();
  const isEditing = Boolean(product);

  const [title, setTitle] = useState(product?.title ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [subtitle, setSubtitle] = useState(product?.subtitle ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [careInstructions, setCareInstructions] = useState(
    product?.care_instructions ?? "Dust gently with a soft dry brush."
  );
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [sellingPrice, setSellingPrice] = useState(
    product ? String(Math.round(product.price_paise / 100)) : ""
  );
  const [originalPrice, setOriginalPrice] = useState(
    product?.original_price_paise
      ? String(Math.round(product.original_price_paise / 100))
      : ""
  );
  const [availability, setAvailability] = useState<
    "ready_to_ship" | "made_to_order" | "out_of_stock"
  >(product?.availability_type ?? "made_to_order");
  const [stockQty, setStockQty] = useState(
    product?.stock_quantity !== null && product?.stock_quantity !== undefined
      ? String(product.stock_quantity)
      : ""
  );
  const [leadTimeDays, setLeadTimeDays] = useState(
    String(product?.lead_time_days ?? 5)
  );
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [isBestSeller, setIsBestSeller] = useState(
    product?.is_best_seller ?? false
  );
  const [occasions, setOccasions] = useState<string[]>(
    product?.occasions ?? []
  );

  const initialMedia: MediaDraft[] = [...(product?.product_media ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((m) => ({
      media_type: m.media_type,
      storage_path: m.storage_path,
      public_url: m.public_url,
      alt_text: m.alt_text ?? "",
      is_primary: Boolean(m.is_primary),
    }));

  const [media, setMedia] = useState<MediaDraft[]>(initialMedia);
  const [removedMedia, setRemovedMedia] = useState<
    { storagePath: string; publicUrl: string }[]
  >([]);

  const [variants, setVariants] = useState<VariantDraft[]>(
    (product?.product_variants ?? []).map((v) => ({
      name: v.name,
      price_override_rupees:
        v.price_override_paise !== null
          ? String(Math.round(v.price_override_paise / 100))
          : "",
      in_stock: v.in_stock,
    }))
  );

  const [customizations, setCustomizations] = useState<CustomizationDraft[]>(
    (product?.product_customization_options ?? []).map((c) => ({
      label: c.label,
      field_type: c.field_type,
      optionsText: Array.isArray(c.options_json)
        ? c.options_json.join(", ")
        : "",
      additional_price_rupees: c.additional_price_paise
        ? String(Math.round(c.additional_price_paise / 100))
        : "0",
      is_required: c.is_required,
    }))
  );

  const [saving, setSaving] = useState(false);

  const toggleOccasion = (occSlug: string) => {
    setOccasions((prev) =>
      prev.includes(occSlug)
        ? prev.filter((s) => s !== occSlug)
        : [...prev, occSlug]
    );
  };

  const moveMedia = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= media.length) return;
    const copy = [...media];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setMedia(copy);
  };

  const setPrimaryImage = (index: number) => {
    setMedia((prev) =>
      prev.map((m, i) => ({
        ...m,
        is_primary: m.media_type === "image" && i === index,
      }))
    );
  };

  const removeMediaItem = (index: number) => {
    const item = media[index];
    if (item.storage_path) {
      setRemovedMedia((prev) => [
        ...prev,
        { storagePath: item.storage_path, publicUrl: item.public_url },
      ]);
    }
    setMedia((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (targetStatus: "draft" | "published" | "archived") => {
    if (!title.trim() || !sellingPrice) {
      pushToast({
        title: "Missing required fields",
        description: "Please provide a product name and selling price.",
        tone: "blush",
      });
      return;
    }

    setSaving(true);
    const payload: ProductEditorPayload = {
      id: product?.id,
      title,
      slug,
      subtitle,
      description,
      care_instructions: careInstructions,
      category_id: categoryId || null,
      selling_price_rupees: Number(sellingPrice),
      original_price_rupees: originalPrice ? Number(originalPrice) : null,
      status: targetStatus,
      availability_type: availability,
      stock_quantity: stockQty !== "" ? Number(stockQty) : null,
      lead_time_days: Number(leadTimeDays) || 0,
      is_featured: isFeatured,
      is_best_seller: isBestSeller,
      is_customizable: customizations.length > 0,
      occasions,
      tags: occasions,
      media: media.map((m, idx) => ({
        ...m,
        sort_order: idx,
      })),
      variants: variants.map((v) => ({
        name: v.name,
        price_override_rupees: v.price_override_rupees
          ? Number(v.price_override_rupees)
          : null,
        in_stock: v.in_stock,
      })),
      customizations: customizations.map((c) => ({
        label: c.label,
        field_type: c.field_type,
        options: c.optionsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        additional_price_rupees: Number(c.additional_price_rupees) || 0,
        is_required: c.is_required,
      })),
      removedStoragePaths: removedMedia,
    };

    const res = await saveProductAction(payload);
    setSaving(false);

    if (res.error) {
      pushToast({ title: "Save failed", description: res.error, tone: "blush" });
      return;
    }

    pushToast({
      title:
        targetStatus === "published"
          ? "Product published to storefront"
          : "Product saved as draft",
      description: title,
      tone: "sage",
    });

    if (!isEditing && res.productId) {
      router.push(`/admin/products/${res.productId}`);
    } else {
      router.refresh();
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
            {isEditing ? `Edit: ${product?.title}` : "Add New Product"}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-cocoa)]">
            Status:{" "}
            <strong className="uppercase">{product?.status ?? "new draft"}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {product?.slug && (
            <Link
              href={`/products/${product.slug}?preview=1`}
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview</span>
            </Link>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("draft")}
            className="border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] hover:bg-[var(--bg-cream)] disabled:opacity-60"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("published")}
            className="bg-[var(--text-mocha)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] hover:bg-[#3A2B26] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Publish Product"}
          </button>
        </div>
      </div>

      {/* Basic Details */}
      <section className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5 sm:p-6">
        <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
          Basic Information
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Product Name *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!isEditing) {
                  setSlug(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9\s-]/g, "")
                      .replace(/\s+/g, "-")
                  );
                }
              }}
              placeholder="The Rosaline Blush Bouquet"
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              URL Slug *
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="rosaline-blush-bouquet"
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Short Description
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="6-stem dusty blush roses & sage eucalyptus"
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
            >
              <option value="">Select category...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
            Full Description
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
            Care Instructions
          </label>
          <input
            type="text"
            value={careInstructions}
            onChange={(e) => setCareInstructions(e.target.value)}
            className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
          />
        </div>
      </section>

      {/* Pricing & Availability */}
      <section className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5 sm:p-6">
        <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
          Pricing &amp; Availability
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Selling Price (₹) *
            </label>
            <input
              type="number"
              min="0"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              placeholder="2499"
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Original Price (₹)
            </label>
            <input
              type="number"
              min="0"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              placeholder="Optional strikethrough"
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Availability
            </label>
            <select
              value={availability}
              onChange={(e) =>
                setAvailability(e.target.value as typeof availability)
              }
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            >
              <option value="made_to_order">Made to Order</option>
              <option value="ready_to_ship">Ready to Ship</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Stock Qty
            </label>
            <input
              type="number"
              min="0"
              value={stockQty}
              onChange={(e) => setStockQty(e.target.value)}
              placeholder="Optional"
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Prep Time (Days)
            </label>
            <input
              type="number"
              min="0"
              value={leadTimeDays}
              onChange={(e) => setLeadTimeDays(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            <span>Featured Product</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isBestSeller}
              onChange={(e) => setIsBestSeller(e.target.checked)}
            />
            <span>Best Seller</span>
          </label>
        </div>

        <div className="pt-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em]">
            Occasion Tags
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {STORE_CONFIG.occasions.map((occ) => {
              const active = occasions.includes(occ.slug);
              return (
                <button
                  key={occ.slug}
                  type="button"
                  onClick={() => toggleOccasion(occ.slug)}
                  className={
                    active
                      ? "border border-[var(--text-mocha)] bg-[var(--text-mocha)] px-3 py-1.5 text-xs text-[var(--bg-ivory)]"
                      : "border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-1.5 text-xs text-[var(--text-mocha)]"
                  }
                >
                  {occ.title}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Photos & Video */}
      <section className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5 sm:p-6">
        <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
          Product Photos &amp; Video
        </h2>
        <MediaUploader
          folder="products"
          accept="both"
          multiple
          label="Upload product photos or videos (JPG, PNG, WebP, MP4, WebM)"
          onUploaded={(uploaded) => {
            setMedia((prev) => {
              const hasPrimary = prev.some((m) => m.is_primary);
              return [
                ...prev,
                ...uploaded.map((u, idx) => ({
                  media_type: u.mediaType,
                  storage_path: u.storagePath,
                  public_url: u.publicUrl,
                  alt_text: title || u.originalName,
                  is_primary: !hasPrimary && u.mediaType === "image" && idx === 0,
                })),
              ];
            });
          }}
        />

        {media.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {media.map((m, idx) => (
              <div
                key={`${m.storage_path}-${idx}`}
                className="space-y-2 border border-[var(--border-hairline)] bg-[var(--bg-white-soft)] p-3"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-cream)]">
                  {m.media_type === "video" ? (
                    <video
                      src={m.public_url}
                      controls
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={m.public_url}
                      alt={m.alt_text || "Product media"}
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                  )}
                  {m.is_primary && (
                    <span className="absolute left-2 top-2 bg-[var(--text-mocha)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--bg-ivory)]">
                      Primary
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  value={m.alt_text}
                  onChange={(e) =>
                    setMedia((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, alt_text: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Image alt text..."
                  className="w-full border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs"
                />

                <div className="flex items-center justify-between gap-1">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveMedia(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move up"
                      className="border border-[var(--border-hairline)] p-1.5 disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMedia(idx, 1)}
                      disabled={idx === media.length - 1}
                      aria-label="Move down"
                      className="border border-[var(--border-hairline)] p-1.5 disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    {m.media_type === "image" && (
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(idx)}
                        aria-label="Set as primary image"
                        className="border border-[var(--border-hairline)] p-1.5 text-[var(--accent-blush-deep)]"
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${m.is_primary ? "fill-current" : ""}`}
                        />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeMediaItem(idx)}
                    aria-label="Remove media"
                    className="border border-[var(--border-hairline)] p-1.5 text-[#9E4A4A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Variants */}
      <section className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
            Product Variants
          </h2>
          <button
            type="button"
            onClick={() =>
              setVariants((prev) => [
                ...prev,
                { name: "", price_override_rupees: "", in_stock: true },
              ])
            }
            className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Variant</span>
          </button>
        </div>
        {variants.map((v, idx) => (
          <div key={idx} className="grid gap-3 sm:grid-cols-12 sm:items-center">
            <input
              type="text"
              value={v.name}
              onChange={(e) =>
                setVariants((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, name: e.target.value } : item
                  )
                )
              }
              placeholder="e.g., Classic 6-Stem"
              className="border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm sm:col-span-5"
            />
            <input
              type="number"
              min="0"
              value={v.price_override_rupees}
              onChange={(e) =>
                setVariants((prev) =>
                  prev.map((item, i) =>
                    i === idx
                      ? { ...item, price_override_rupees: e.target.value }
                      : item
                  )
                )
              }
              placeholder="Price override ₹ (optional)"
              className="border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm sm:col-span-4"
            />
            <label className="flex items-center gap-1.5 text-xs sm:col-span-2">
              <input
                type="checkbox"
                checked={v.in_stock}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, in_stock: e.target.checked } : item
                    )
                  )
                }
              />
              <span>In stock</span>
            </label>
            <button
              type="button"
              onClick={() =>
                setVariants((prev) => prev.filter((_, i) => i !== idx))
              }
              className="text-[#9E4A4A] sm:col-span-1"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </section>

      {/* Customization Options */}
      <section className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
            Customization Choices
          </h2>
          <button
            type="button"
            onClick={() =>
              setCustomizations((prev) => [
                ...prev,
                {
                  label: "",
                  field_type: "select",
                  optionsText: "",
                  additional_price_rupees: "0",
                  is_required: false,
                },
              ])
            }
            className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Option</span>
          </button>
        </div>

        {customizations.map((c, idx) => (
          <div
            key={idx}
            className="grid gap-3 border border-[var(--border-hairline)] bg-[var(--bg-white-soft)] p-3 sm:grid-cols-12 sm:items-center"
          >
            <input
              type="text"
              value={c.label}
              onChange={(e) =>
                setCustomizations((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, label: e.target.value } : item
                  )
                )
              }
              placeholder="Label (e.g., Ribbon Color)"
              className="border border-[var(--border-strong)] px-3 py-2 text-sm sm:col-span-3"
            />
            <select
              value={c.field_type}
              onChange={(e) =>
                setCustomizations((prev) =>
                  prev.map((item, i) =>
                    i === idx
                      ? {
                          ...item,
                          field_type: e.target.value as "text" | "select" | "swatch",
                        }
                      : item
                  )
                )
              }
              className="border border-[var(--border-strong)] px-3 py-2 text-sm sm:col-span-2"
            >
              <option value="select">Dropdown</option>
              <option value="text">Text Input</option>
              <option value="swatch">Color Choices</option>
            </select>
            <input
              type="text"
              value={c.optionsText}
              onChange={(e) =>
                setCustomizations((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, optionsText: e.target.value } : item
                  )
                )
              }
              placeholder="Choices (comma separated)"
              className="border border-[var(--border-strong)] px-3 py-2 text-sm sm:col-span-4"
            />
            <input
              type="number"
              min="0"
              value={c.additional_price_rupees}
              onChange={(e) =>
                setCustomizations((prev) =>
                  prev.map((item, i) =>
                    i === idx
                      ? { ...item, additional_price_rupees: e.target.value }
                      : item
                  )
                )
              }
              placeholder="+ ₹"
              className="border border-[var(--border-strong)] px-3 py-2 text-sm sm:col-span-2"
            />
            <button
              type="button"
              onClick={() =>
                setCustomizations((prev) => prev.filter((_, i) => i !== idx))
              }
              className="text-[#9E4A4A] sm:col-span-1"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
