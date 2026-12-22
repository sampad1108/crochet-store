"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Download,
  Flower2,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";
import type { DbBouquetComponent } from "@/types/database";
import { STORE_CONFIG } from "@/config/store";
import { useStore } from "@/components/providers/StoreProvider";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import { BouquetPreview2D } from "@/components/bouquet-studio/BouquetPreview2D";
import { MessagingOrderDialog } from "@/components/storefront/MessagingOrderDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { generateEnquiryRef } from "@/lib/enquiry";
import { formatPrice, cn } from "@/lib/utils";

interface StemSelection {
  component: DbBouquetComponent;
  colorName: string;
  colorHex: string;
  colorImageUrl?: string;
  quantity: number;
}

export function BouquetStudioClient({
  components,
}: {
  components: DbBouquetComponent[];
}) {
  const { addToCart, openCart, pushToast } = useStore();
  const { config } = useStoreConfig();

  const flowers = useMemo(
    () => components.filter((c) => c.component_type === "flower"),
    [components]
  );
  const foliage = useMemo(
    () => components.filter((c) => c.component_type === "foliage"),
    [components]
  );
  const wrappers = useMemo(
    () => components.filter((c) => c.component_type === "wrapper"),
    [components]
  );
  const ribbons = useMemo(
    () => components.filter((c) => c.component_type === "ribbon"),
    [components]
  );
  const addons = useMemo(
    () => components.filter((c) => c.component_type === "addon"),
    [components]
  );

  const [chosenColorByComp, setChosenColorByComp] = useState<
    Record<string, { name: string; hex: string; image_url?: string }>
  >(() => {
    const map: Record<string, { name: string; hex: string; image_url?: string }> =
      {};
    for (const c of components) {
      if (Array.isArray(c.available_colors) && c.available_colors.length > 0) {
        map[c.id] = c.available_colors[0];
      }
    }
    return map;
  });

  const [stemMap, setStemMap] = useState<Record<string, StemSelection>>({});
  const [selectedWrapperId, setSelectedWrapperId] = useState<string>(
    wrappers.find((w) => w.is_available)?.id ?? ""
  );
  const [selectedRibbonId, setSelectedRibbonId] = useState<string>(
    ribbons.find((r) => r.is_available)?.id ?? ""
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [occasion, setOccasion] = useState<string>("");
  const [preferredDeliveryDate, setPreferredDeliveryDate] = useState<string>("");
  const [giftMessage, setGiftMessage] = useState("");
  const [extraNotes, setExtraNotes] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [enquiryRef, setEnquiryRef] = useState(() => generateEnquiryRef());

  const selectedStems = Object.values(stemMap);
  const totalStemCount = selectedStems.reduce((s, i) => s + i.quantity, 0);
  const activeSize = config.bouquetSizes.find(
    (sz) => totalStemCount >= sz.min && totalStemCount <= sz.max
  );
  const selectedSizeLabel = activeSize?.label ?? "";

  const handleResetBouquet = () => {
    setStemMap({});
    setSelectedAddonIds([]);
    setOccasion("");
    setPreferredDeliveryDate("");
    setGiftMessage("");
    setExtraNotes("");
    pushToast({ title: "Bouquet reset", tone: "default" });
  };

  const handleSaveAsImage = () => {
    if (totalStemCount === 0) {
      pushToast({
        title: "Add at least one stem first",
        description: "Select flowers to export your bouquet preview.",
        tone: "blush",
      });
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 1000;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Warm Ivory Studio Background
    ctx.fillStyle = "#FFF9F2";
    ctx.fillRect(0, 0, 800, 1000);
    ctx.strokeStyle = "#E5D9CC";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 752, 952);

    // Header
    ctx.fillStyle = "#4B3933";
    ctx.font = "600 34px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(config.brandName, 400, 88);
    ctx.fillStyle = "#746058";
    ctx.font = "500 16px sans-serif";
    ctx.fillText(
      `CUSTOM BOUQUET · ${totalStemCount} STEMS · EST. ${formatPrice(bouquetTotalPaise)}`,
      400,
      122
    );

    // Wrapper Cone
    const wrapColor =
      (selectedWrapper && chosenColorByComp[selectedWrapper.id]?.hex) ||
      "#E8DDD0";
    const ribColor =
      (selectedRibbon && chosenColorByComp[selectedRibbon.id]?.hex) ||
      "#4B3933";

    // Draw stems & blooms in dome
    const expanded = selectedStems.flatMap((s) =>
      Array.from({ length: s.quantity }, () => s)
    );
    const total = Math.min(expanded.length, 24);
    for (let i = 0; i < total; i++) {
      const s = expanded[i];
      const t = total === 1 ? 0.5 : i / (total - 1);
      const angle = ((total <= 3 ? -22 : -36) + t * (total <= 3 ? 44 : 72)) * (Math.PI / 180);
      const len = 210 + (i % 3) * 28;
      const gx = 400;
      const gy = 630;
      const bx = gx + Math.sin(angle) * len;
      const by = gy - Math.cos(angle) * len;

      ctx.strokeStyle = "#5F7255";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(bx, by);
      ctx.stroke();

      ctx.fillStyle = s.colorHex || "#EAC3C8";
      ctx.beginPath();
      ctx.arc(bx, by, total <= 6 ? 34 : 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFF9F2";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Front paper cone
    ctx.fillStyle = wrapColor;
    ctx.beginPath();
    ctx.moveTo(250, 500);
    ctx.lineTo(550, 500);
    ctx.lineTo(445, 760);
    ctx.lineTo(355, 760);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#BCA996";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ribbon band
    ctx.fillStyle = ribColor;
    ctx.fillRect(342, 618, 116, 20);

    // Summary lines
    ctx.fillStyle = "#4B3933";
    ctx.font = "500 18px sans-serif";
    const summaryText = selectedStems
      .map((s) => `${s.quantity}× ${s.component.name} (${s.colorName})`)
      .join(" · ");
    ctx.fillText(summaryText.slice(0, 72), 400, 835);
    if (selectedWrapper || selectedRibbon) {
      ctx.fillStyle = "#746058";
      ctx.font = "400 16px sans-serif";
      ctx.fillText(
        `${selectedWrapper?.name ?? "Atelier Wrap"}${selectedRibbon ? ` · ${selectedRibbon.name}` : ""}`,
        400,
        870
      );
    }
    ctx.fillStyle = "#98867F";
    ctx.font = "400 13px sans-serif";
    ctx.fillText("Illustrative Bouquet Preview", 400, 930);

    const link = document.createElement("a");
    link.download = `petal-and-thread-bouquet-${totalStemCount}-stems.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    pushToast({ title: "Bouquet image saved", tone: "sage" });
  };

  if (!config.bouquetStudioEnabled) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          eyebrow="Bouquet Studio"
          title="Bouquet Studio is currently paused"
          description="Our studio is taking a brief pause on stem-by-stem custom bouquets. Browse our ready-made bouquets or send a custom request."
          actionLabel="Browse Ready Bouquets"
          actionHref="/collections/crochet-bouquets"
        />
      </div>
    );
  }

  if (components.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          eyebrow="Bouquet Studio"
          title="Our stem bar is currently being stocked"
          description="Our artist is preparing individual crochet flower stems and wrapping options. Meanwhile, you can request any custom bouquet directly."
          actionLabel="Request Custom Bouquet"
          actionHref="/custom-orders"
        />
      </div>
    );
  }

  const minStems = config.bouquetMinStems || 1;
  const maxStems = config.bouquetMaxStems || 24;

  const updateStemQty = (comp: DbBouquetComponent, delta: number) => {
    if (!comp.is_available) return;
    if (delta > 0 && totalStemCount >= maxStems) {
      pushToast({
        title: `Maximum ${maxStems} stems reached`,
        description: "Remove a stem or contact us for larger event arrangements.",
        tone: "blush",
      });
      return;
    }

    const color = chosenColorByComp[comp.id] ?? {
      name: "Signature",
      hex: "#EAC3C8",
    };
    const key = `${comp.id}::${color.name}`;

    setStemMap((prev) => {
      const existing = prev[key];
      const nextQty = (existing?.quantity ?? 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return {
        ...prev,
        [key]: {
          component: comp,
          colorName: color.name,
          colorHex: color.hex,
          colorImageUrl: color.image_url,
          quantity: nextQty,
        },
      };
    });
  };

  const selectedWrapper = wrappers.find((w) => w.id === selectedWrapperId);
  const selectedRibbon = ribbons.find((r) => r.id === selectedRibbonId);
  const selectedAddons = addons.filter((a) => selectedAddonIds.includes(a.id));

  const stemsTotalPaise = selectedStems.reduce(
    (s, i) => s + i.component.price_paise * i.quantity,
    0
  );
  const wrapTotalPaise =
    (selectedWrapper?.price_paise ?? 0) + (selectedRibbon?.price_paise ?? 0);
  const addonsTotalPaise = selectedAddons.reduce(
    (s, a) => s + a.price_paise,
    0
  );
  const bouquetTotalPaise = stemsTotalPaise + wrapTotalPaise + addonsTotalPaise;

  const buildBouquetSummary = () => {
    const parts: string[] = [];
    if (selectedSizeLabel) {
      parts.push(`Size Guide: ${selectedSizeLabel}`);
    }
    if (selectedStems.length > 0) {
      parts.push(
        "Stems: " +
          selectedStems
            .map(
              (s) => `${s.quantity}× ${s.component.name} (${s.colorName})`
            )
            .join(", ")
      );
    }
    if (selectedWrapper) {
      const wrapColor = chosenColorByComp[selectedWrapper.id]?.name;
      parts.push(
        `Wrap: ${selectedWrapper.name}${wrapColor ? ` (${wrapColor})` : ""}`
      );
    }
    if (selectedRibbon) {
      const ribColor = chosenColorByComp[selectedRibbon.id]?.name;
      parts.push(
        `Ribbon: ${selectedRibbon.name}${ribColor ? ` (${ribColor})` : ""}`
      );
    }
    if (selectedAddons.length > 0) {
      parts.push(`Add-ons: ${selectedAddons.map((a) => a.name).join(", ")}`);
    }
    return parts.join(" · ");
  };

  const validateMinimum = () => {
    if (totalStemCount < minStems) {
      pushToast({
        title: `Select at least ${minStems} stem${minStems > 1 ? "s" : ""}`,
        description: `Your bouquet currently has ${totalStemCount} stem(s).`,
        tone: "blush",
      });
      return false;
    }
    return true;
  };

  const handleOrderNow = () => {
    if (!validateMinimum()) return;
    setEnquiryRef(generateEnquiryRef());
    setDialogOpen(true);
  };

  const handleAddBouquetToBag = () => {
    if (!validateMinimum()) return;
    const summary = buildBouquetSummary();
    addToCart({
      productId: `custom-bouquet-${Date.now()}`,
      slug: "bouquet-studio",
      title: `Custom Crochet Bouquet (${totalStemCount} Stems)`,
      image:
        selectedStems[0]?.component.image_url ||
        "/images/bouquet-studio-promo.jpg",
      variantId: `${totalStemCount}-stems`,
      variantName: selectedWrapper?.name || "Atelier Wrap",
      pricePaise: bouquetTotalPaise,
      quantity: 1,
      availability: "made_to_order",
      leadTimeDays: 5,
      customizationNote: [
        summary,
        occasion ? `Occasion: ${occasion}` : "",
        preferredDeliveryDate ? `Target Date: ${preferredDeliveryDate}` : "",
        giftMessage.trim() ? `Gift Message: ${giftMessage.trim()}` : "",
        extraNotes.trim() ? `Notes: ${extraNotes.trim()}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    });
    openCart();
  };

  const previewStems = selectedStems.map((s) => ({
    id: s.component.id,
    name: s.component.name,
    colorName: s.colorName,
    colorHex: s.colorHex,
    imageUrl: s.colorImageUrl || s.component.image_url,
    transparentImageUrl: s.component.transparent_image_url,
    isFoliage: s.component.component_type === "foliage",
    quantity: s.quantity,
  }));

  const renderStemGrid = (list: DbBouquetComponent[], emptyMsg: string) => {
    if (list.length === 0) {
      return <p className="text-xs text-[var(--text-muted)]">{emptyMsg}</p>;
    }
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((comp) => {
          const activeColor = chosenColorByComp[comp.id] ?? {
            name: "Signature",
            hex: "#EAC3C8",
          };
          const currentKey = `${comp.id}::${activeColor.name}`;
          const currentQty = stemMap[currentKey]?.quantity ?? 0;
          const totalForComp = Object.values(stemMap)
            .filter((s) => s.component.id === comp.id)
            .reduce((sum, s) => sum + s.quantity, 0);

          const thumbUrl = activeColor.image_url || comp.image_url;

          return (
            <div
              key={comp.id}
              className={cn(
                "flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-white-soft)] p-4 transition-colors",
                totalForComp > 0 && "border-[var(--text-mocha)]",
                !comp.is_available && "opacity-60"
              )}
            >
              <div className="flex gap-3.5">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)]">
                  {thumbUrl ? (
                    <Image
                      src={thumbUrl}
                      alt={comp.name}
                      fill
                      sizes="80px"
                      className="object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[10px] text-[var(--text-muted)]">
                      Stem
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-editorial text-xl leading-tight text-[var(--text-mocha)]">
                      {comp.name}
                    </h3>
                    <span className="text-xs font-semibold tabular-nums text-[var(--text-mocha)]">
                      {formatPrice(comp.price_paise)}
                    </span>
                  </div>
                  {comp.description && (
                    <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-cocoa)]">
                      {comp.description}
                    </p>
                  )}
                  {!comp.is_available && (
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9E4A4A]">
                      Currently Unavailable
                    </p>
                  )}
                </div>
              </div>

              {Array.isArray(comp.available_colors) &&
                comp.available_colors.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {comp.available_colors.map((c) => {
                      const selected = activeColor.name === c.name;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          disabled={!comp.is_available}
                          onClick={() =>
                            setChosenColorByComp((prev) => ({
                              ...prev,
                              [comp.id]: c,
                            }))
                          }
                          className={cn(
                            "inline-flex items-center gap-1.5 border px-2 py-1 text-[11px] transition-colors",
                            selected
                              ? "border-[var(--text-mocha)] bg-[var(--bg-cream)] font-medium text-[var(--text-mocha)]"
                              : "border-[var(--border-hairline)] text-[var(--text-cocoa)] hover:border-[var(--border-strong)]"
                          )}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span>{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

              <div className="mt-3.5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
                <span className="text-[11px] text-[var(--text-cocoa)]">
                  {totalForComp > 0 ? `${totalForComp} in bouquet` : "Per stem"}
                </span>
                <div className="inline-flex items-center border border-[var(--border-strong)] bg-[var(--bg-ivory)]">
                  <button
                    type="button"
                    disabled={!comp.is_available || currentQty === 0}
                    onClick={() => updateStemQty(comp, -1)}
                    aria-label={`Remove ${comp.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center text-[var(--text-mocha)] hover:bg-[var(--bg-cream)] disabled:opacity-35"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-8 text-center text-xs font-medium tabular-nums">
                    {currentQty}
                  </span>
                  <button
                    type="button"
                    disabled={!comp.is_available}
                    onClick={() => updateStemQty(comp, 1)}
                    aria-label={`Add ${comp.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center text-[var(--text-mocha)] hover:bg-[var(--bg-cream)] disabled:opacity-35"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-28 sm:px-6 sm:py-12 lg:px-10 lg:pb-16">
      <div className="border-b border-[var(--border-hairline)] pb-6">
        <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
          <Flower2 className="h-3.5 w-3.5 text-[var(--accent-lavender-deep)]" />
          <span>Interactive Bouquet Atelier</span>
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-[var(--text-mocha)] sm:text-5xl">
          Build Your Own Bouquet
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-cocoa)]">
          Compose a lasting crochet arrangement stem by stem ({minStems}–{maxStems}{" "}
          stems). Choose your blooms, yarn colors, wrapping paper, and a
          handwritten card note.
        </p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Sticky Interactive 2D Preview + Price Breakdown */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
          <div className="border border-[var(--border-hairline)] bg-[var(--bg-cream)]/60 p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
                Live Bouquet Preview
              </h2>
              <span className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em]">
                {totalStemCount} / {maxStems} Stems
              </span>
            </div>

            <div className="mt-4">
              <BouquetPreview2D
                stems={previewStems}
                wrapper={selectedWrapper}
                wrapperColorHex={
                  selectedWrapper
                    ? chosenColorByComp[selectedWrapper.id]?.hex ?? "#E8DDD0"
                    : "#E8DDD0"
                }
                ribbon={selectedRibbon}
                ribbonColorHex={
                  selectedRibbon
                    ? chosenColorByComp[selectedRibbon.id]?.hex ?? "#4B3933"
                    : "#4B3933"
                }
                hasAddons={selectedAddons.length > 0}
              />
            </div>

            {selectedStems.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {selectedStems.map((sel) => (
                  <span
                    key={`${sel.component.id}::${sel.colorName}`}
                    className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] px-2 py-1 text-[11px]"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: sel.colorHex }}
                    />
                    <span>
                      {sel.quantity}× {sel.component.name} ({sel.colorName})
                    </span>
                  </span>
                ))}
              </div>
            )}

            {/* Price Breakdown */}
            <div className="mt-4 space-y-2 border-t border-[var(--border-hairline)] pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--text-cocoa)]">
                  Stems ({totalStemCount})
                </span>
                <span className="tabular-nums font-medium">
                  {formatPrice(stemsTotalPaise)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-cocoa)]">
                  Wrapping &amp; Ribbon
                </span>
                <span className="tabular-nums font-medium">
                  {wrapTotalPaise === 0
                    ? "Included"
                    : formatPrice(wrapTotalPaise)}
                </span>
              </div>
              {addonsTotalPaise > 0 && (
                <div className="flex justify-between">
                  <span className="text-[var(--text-cocoa)]">Add-ons</span>
                  <span className="tabular-nums font-medium">
                    {formatPrice(addonsTotalPaise)}
                  </span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-[var(--border-hairline)] pt-3">
                <span className="font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]">
                  Estimated Total
                </span>
                <span className="font-editorial text-3xl tabular-nums text-[var(--text-mocha)]">
                  {formatPrice(bouquetTotalPaise)}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={handleOrderNow}
                className="flex w-full items-center justify-center gap-2 bg-[var(--text-mocha)] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Order Bouquet on WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={handleAddBouquetToBag}
                className="flex w-full items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-linen)]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add Custom Bouquet to Bag</span>
              </button>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSaveAsImage}
                  className="inline-flex items-center justify-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] px-3 py-2 text-[11px] font-medium text-[var(--text-mocha)] hover:bg-[var(--bg-linen)]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Save Image</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetBouquet}
                  className="inline-flex items-center justify-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] px-3 py-2 text-[11px] font-medium text-[var(--text-cocoa)] hover:bg-[var(--bg-linen)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Interactive Studio Steps */}
        <div className="space-y-10 lg:col-span-7">
          {/* Bouquet Size Guide (automatically highlights based on actual stem count) */}
          {config.bouquetSizes.length > 0 && (
            <section>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-cocoa)]">
                Size Guide (Updates Automatically with Stem Count)
              </p>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                {config.bouquetSizes.map((sz) => {
                  const isCurrentSize =
                    totalStemCount >= sz.min && totalStemCount <= sz.max;
                  return (
                    <div
                      key={sz.label}
                      className={cn(
                        "border p-3 text-left text-xs transition-colors",
                        isCurrentSize
                          ? "border-[var(--text-mocha)] bg-[var(--bg-cream)] font-medium text-[var(--text-mocha)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-white-soft)] text-[var(--text-cocoa)]"
                      )}
                    >
                      {sz.label}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Step 1: Flowers */}
          <section>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-cocoa)]">
              Step 01 · Blooms
            </p>
            <h2 className="mt-1 font-editorial text-3xl text-[var(--text-mocha)]">
              Select Your Crochet Flowers
            </h2>
            <div className="mt-4">
              {renderStemGrid(flowers, "No individual flowers configured yet.")}
            </div>
          </section>

          {/* Step 2: Foliage */}
          {foliage.length > 0 && (
            <section className="border-t border-[var(--border-hairline)] pt-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-cocoa)]">
                Step 02 · Greenery
              </p>
              <h2 className="mt-1 font-editorial text-3xl text-[var(--text-mocha)]">
                Add Foliage &amp; Fillers
              </h2>
              <div className="mt-4">{renderStemGrid(foliage, "")}</div>
            </section>
          )}

          {/* Step 3: Wrapping & Ribbon */}
          {(wrappers.length > 0 || ribbons.length > 0) && (
            <section className="space-y-6 border-t border-[var(--border-hairline)] pt-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-cocoa)]">
                  Step 03 · Presentation
                </p>
                <h2 className="mt-1 font-editorial text-3xl text-[var(--text-mocha)]">
                  Choose Wrapping &amp; Ribbon
                </h2>
              </div>

              {wrappers.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]">
                    Wrapping Material &amp; Color
                  </p>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                    {wrappers.map((w) => (
                      <div
                        key={w.id}
                        className={cn(
                          "border p-3.5 text-xs transition-colors",
                          selectedWrapperId === w.id
                            ? "border-[var(--text-mocha)] bg-[var(--bg-cream)]"
                            : "border-[var(--border-hairline)] bg-[var(--bg-white-soft)]"
                        )}
                      >
                        <button
                          type="button"
                          disabled={!w.is_available}
                          onClick={() => setSelectedWrapperId(w.id)}
                          className="flex w-full items-center justify-between text-left"
                        >
                          <div>
                            <p className="font-medium text-[var(--text-mocha)]">
                              {w.name}
                            </p>
                            <p className="text-[11px] text-[var(--text-cocoa)]">
                              {w.price_paise === 0
                                ? "Included"
                                : `+${formatPrice(w.price_paise)}`}
                            </p>
                          </div>
                          {selectedWrapperId === w.id && (
                            <Check className="h-4 w-4 text-[var(--text-mocha)]" />
                          )}
                        </button>
                        {selectedWrapperId === w.id &&
                          Array.isArray(w.available_colors) &&
                          w.available_colors.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-2">
                              {w.available_colors.map((c) => (
                                <button
                                  key={c.name}
                                  type="button"
                                  onClick={() =>
                                    setChosenColorByComp((prev) => ({
                                      ...prev,
                                      [w.id]: c,
                                    }))
                                  }
                                  className={cn(
                                    "inline-flex items-center gap-1 border px-2 py-0.5 text-[10px]",
                                    chosenColorByComp[w.id]?.name === c.name
                                      ? "border-[var(--text-mocha)] font-semibold"
                                      : "border-[var(--border-hairline)]"
                                  )}
                                >
                                  <span
                                    className="h-2.5 w-2.5 rounded-full border border-black/15"
                                    style={{ backgroundColor: c.hex }}
                                  />
                                  <span>{c.name}</span>
                                </button>
                              ))}
                            </div>
                          )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {ribbons.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]">
                    Ribbon Style &amp; Color
                  </p>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                    {ribbons.map((r) => (
                      <div
                        key={r.id}
                        className={cn(
                          "border p-3.5 text-xs transition-colors",
                          selectedRibbonId === r.id
                            ? "border-[var(--text-mocha)] bg-[var(--bg-cream)]"
                            : "border-[var(--border-hairline)] bg-[var(--bg-white-soft)]"
                        )}
                      >
                        <button
                          type="button"
                          disabled={!r.is_available}
                          onClick={() => setSelectedRibbonId(r.id)}
                          className="flex w-full items-center justify-between text-left"
                        >
                          <div>
                            <p className="font-medium text-[var(--text-mocha)]">
                              {r.name}
                            </p>
                            <p className="text-[11px] text-[var(--text-cocoa)]">
                              {r.price_paise === 0
                                ? "Included"
                                : `+${formatPrice(r.price_paise)}`}
                            </p>
                          </div>
                          {selectedRibbonId === r.id && (
                            <Check className="h-4 w-4 text-[var(--text-mocha)]" />
                          )}
                        </button>
                        {selectedRibbonId === r.id &&
                          Array.isArray(r.available_colors) &&
                          r.available_colors.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-2">
                              {r.available_colors.map((c) => (
                                <button
                                  key={c.name}
                                  type="button"
                                  onClick={() =>
                                    setChosenColorByComp((prev) => ({
                                      ...prev,
                                      [r.id]: c,
                                    }))
                                  }
                                  className={cn(
                                    "inline-flex items-center gap-1 border px-2 py-0.5 text-[10px]",
                                    chosenColorByComp[r.id]?.name === c.name
                                      ? "border-[var(--text-mocha)] font-semibold"
                                      : "border-[var(--border-hairline)]"
                                  )}
                                >
                                  <span
                                    className="h-2.5 w-2.5 rounded-full border border-black/15"
                                    style={{ backgroundColor: c.hex }}
                                  />
                                  <span>{c.name}</span>
                                </button>
                              ))}
                            </div>
                          )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Step 4: Add-ons, Occasion, Delivery Date & Gift Note */}
          <section className="space-y-5 border-t border-[var(--border-hairline)] pt-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-cocoa)]">
                Step 04 · Personalization
              </p>
              <h2 className="mt-1 font-editorial text-3xl text-[var(--text-mocha)]">
                Finishing Touches &amp; Gift Note
              </h2>
            </div>

            {addons.length > 0 && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {addons.map((a) => {
                  const active = selectedAddonIds.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      disabled={!a.is_available}
                      onClick={() =>
                        setSelectedAddonIds((prev) =>
                          active
                            ? prev.filter((id) => id !== a.id)
                            : [...prev, a.id]
                        )
                      }
                      className={cn(
                        "flex items-center justify-between border p-3.5 text-left text-xs transition-colors",
                        active
                          ? "border-[var(--text-mocha)] bg-[var(--bg-cream)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-white-soft)]"
                      )}
                    >
                      <div>
                        <p className="font-medium text-[var(--text-mocha)]">
                          {a.name}
                        </p>
                        <p className="text-[11px] text-[var(--text-cocoa)]">
                          +{formatPrice(a.price_paise)}
                        </p>
                      </div>
                      {active && (
                        <Check className="h-4 w-4 text-[var(--text-mocha)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="bouquet-occasion"
                  className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
                >
                  Occasion (Optional)
                </label>
                <select
                  id="bouquet-occasion"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm text-[var(--text-mocha)]"
                >
                  <option value="">Select occasion...</option>
                  {STORE_CONFIG.occasions.map((o) => (
                    <option key={o.slug} value={o.title}>
                      {o.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="bouquet-delivery-date"
                  className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
                >
                  Preferred Delivery Date (Optional)
                </label>
                <input
                  id="bouquet-delivery-date"
                  type="date"
                  value={preferredDeliveryDate}
                  onChange={(e) => setPreferredDeliveryDate(e.target.value)}
                  className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm text-[var(--text-mocha)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="bouquet-gift-message"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
              >
                Handwritten Gift Card Message (Optional)
              </label>
              <textarea
                id="bouquet-gift-message"
                rows={2}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Write a personal note for your recipient..."
                className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="bouquet-extra-notes"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
              >
                Additional Customization Requests (Optional)
              </label>
              <input
                id="bouquet-extra-notes"
                type="text"
                value={extraNotes}
                onChange={(e) => setExtraNotes(e.target.value)}
                placeholder="Arrangement shape, stem height, or special request..."
                className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
              />
            </div>

            <p className="text-xs text-[var(--text-cocoa)]">
              Want something completely bespoke not listed here?{" "}
              <Link
                href="/custom-orders"
                className="font-medium text-[var(--text-mocha)] underline underline-offset-4"
              >
                Send a Custom Design Request
              </Link>
              .
            </p>
          </section>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-hairline)] bg-[var(--bg-ivory)]/98 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <div className="min-w-0 pr-1">
            <p className="text-xs text-[var(--text-cocoa)]">
              {totalStemCount} {totalStemCount === 1 ? "stem" : "stems"}
            </p>
            <p className="text-sm font-semibold tabular-nums text-[var(--text-mocha)]">
              {formatPrice(bouquetTotalPaise)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddBouquetToBag}
            aria-label="Add Bouquet to Bag"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-cream)] text-[var(--text-mocha)]"
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleOrderNow}
            className="flex h-11 flex-1 items-center justify-center gap-2 bg-[var(--text-mocha)] px-4 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Order Bouquet</span>
          </button>
        </div>
      </div>

      <MessagingOrderDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        enquiryRef={enquiryRef}
        initialGiftMessage={giftMessage}
        initialOccasion={occasion}
        initialDeliveryDate={preferredDeliveryDate}
        initialNotes={extraNotes}
        hideGiftMessageInput
        items={[
          {
            productId: "custom-bouquet",
            slug: "bouquet-studio",
            title: `Custom Crochet Bouquet (${totalStemCount} Stems)`,
            variantName: selectedWrapper?.name ?? "Atelier Wrap",
            customizationNote: buildBouquetSummary(),
            bouquetSelections: [
              ...selectedStems.map((s) => ({
                componentId: s.component.id,
                quantity: s.quantity,
              })),
              ...(selectedWrapper
                ? [{ componentId: selectedWrapper.id, quantity: 1 }]
                : []),
              ...(selectedRibbon
                ? [{ componentId: selectedRibbon.id, quantity: 1 }]
                : []),
              ...selectedAddons.map((a) => ({
                componentId: a.id,
                quantity: 1,
              })),
            ],
            quantity: 1,
            unitPricePaise: bouquetTotalPaise,
          },
        ]}
      />
    </div>
  );
}
