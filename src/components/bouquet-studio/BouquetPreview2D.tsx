"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles } from "lucide-react";
import type { DbBouquetComponent } from "@/types/database";

export interface PreviewStem {
  id: string;
  name: string;
  colorName: string;
  colorHex: string;
  imageUrl: string | null;
  transparentImageUrl?: string | null;
  isFoliage: boolean;
  quantity: number;
}

interface BouquetPreview2DProps {
  stems: PreviewStem[];
  wrapper?: DbBouquetComponent;
  wrapperColorHex?: string;
  ribbon?: DbBouquetComponent;
  ribbonColorHex?: string;
  hasAddons?: boolean;
}

interface StemPlacement {
  angle: number;
  heightPx: number;
  bloomSizePx: number;
  zIndex: number;
}

function getStemPlacement(
  index: number,
  total: number,
  isFoliage: boolean
): StemPlacement {
  if (total <= 1) {
    return {
      angle: 0,
      heightPx: isFoliage ? 178 : 168,
      bloomSizePx: 112,
      zIndex: isFoliage ? 8 : 22,
    };
  }

  // Dynamic sizing: larger blooms for 1-6 stems, balanced multi-tier dome up to 24 stems
  const bloomSizePx =
    total <= 4 ? 104 : total <= 8 ? 90 : total <= 14 ? 78 : 68;

  // Assign into 3 natural tiers (back, mid, front) so petals overlap organically without overflow
  const tier = index % 3; // 0 = back/tall, 1 = mid, 2 = front/low
  const t = total === 1 ? 0.5 : index / (total - 1); // 0..1 across fan
  const maxFan = total <= 3 ? 22 : total <= 6 ? 30 : total <= 12 ? 36 : 40;
  const baseAngle = -maxFan + t * (maxFan * 2);

  // Subtle organic jitter deterministic by index
  const jitterAngle = ((index * 17) % 7) - 3;
  const angle = Math.max(-42, Math.min(42, baseAngle + jitterAngle * 0.6));

  // Dome height curve (center stems taller, outer stems slightly lower)
  const centerFactor = Math.cos((angle * Math.PI) / 180);
  const tierHeightOffset = tier === 0 ? 28 : tier === 1 ? 10 : -8;
  const foliageBoost = isFoliage ? 16 : 0;
  const heightPx = Math.round(
    132 + centerFactor * 34 + tierHeightOffset + foliageBoost
  );

  const zIndex = isFoliage
    ? 6 + index
    : tier === 0
    ? 12 + index
    : tier === 1
    ? 18 + index
    : 24 + index;

  return { angle, heightPx, bloomSizePx, zIndex };
}

export function BouquetPreview2D({
  stems,
  wrapper,
  wrapperColorHex = "#E8DDD0",
  ribbon,
  ribbonColorHex = "#4B3933",
  hasAddons = false,
}: BouquetPreview2DProps) {
  // Expand all selected stems up to 24
  const expandedStems: (Omit<PreviewStem, "quantity"> & {
    instanceKey: string;
  })[] = [];
  for (const s of stems) {
    for (let i = 0; i < s.quantity && expandedStems.length < 24; i++) {
      expandedStems.push({
        id: s.id,
        name: s.name,
        colorName: s.colorName,
        colorHex: s.colorHex,
        imageUrl: s.imageUrl,
        transparentImageUrl: s.transparentImageUrl,
        isFoliage: s.isFoliage,
        instanceKey: `${s.id}-${s.colorName}-${i}`,
      });
    }
  }

  const count = expandedStems.length;
  const wrapperAsset = wrapper?.transparent_image_url || wrapper?.image_url;
  const ribbonAsset = ribbon?.transparent_image_url || ribbon?.image_url;

  return (
    <div className="relative flex h-[380px] w-full flex-col items-center justify-end overflow-hidden border border-[var(--border-hairline)] bg-[radial-gradient(circle_at_50%_30%,#FFFCF8_0%,#F3E9DC_100%)] p-4 sm:h-[430px]">
      {/* Illustrative Preview Label */}
      <div className="absolute left-3 top-3 z-40 border border-[var(--border-hairline)] bg-[var(--bg-ivory)]/92 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-cocoa)]">
        Illustrative Preview
      </div>

      {hasAddons && (
        <span className="absolute right-3 top-3 z-40 inline-flex items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-ivory)]/92 px-2.5 py-1 text-[10px] font-medium text-[var(--text-mocha)]">
          <Sparkles className="h-3 w-3 text-[var(--accent-blush-deep)]" />
          <span>Add-ons included</span>
        </span>
      )}

      {count === 0 ? (
        <div className="my-auto flex flex-col items-center px-4 text-center">
          <Sparkles className="h-6 w-6 text-[var(--accent-blush-deep)]" />
          <p className="mt-2 font-editorial text-2xl text-[var(--text-mocha)]">
            Your Bouquet Canvas
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--text-cocoa)]">
            Select flowers and foliage to watch your custom crochet bouquet
            take shape.
          </p>
        </div>
      ) : (
        <div className="relative h-full w-full max-w-[340px]">
          {/* Back Paper Layer */}
          {!wrapperAsset && (
            <svg
              viewBox="0 0 280 340"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="paperBack" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={wrapperColorHex} stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#CBBBA9" stopOpacity="0.88" />
                </linearGradient>
              </defs>
              {/* Soft back pleated paper collar */}
              <path
                d="M 48 150 Q 140 120 232 150 L 166 320 L 114 320 Z"
                fill="url(#paperBack)"
                stroke="#BCA996"
                strokeWidth="1.2"
              />
              {/* Inner tissue paper layer */}
              <path
                d="M 68 158 Q 140 136 212 158 L 160 280 L 120 280 Z"
                fill="#FFF9F2"
                opacity="0.72"
              />
            </svg>
          )}

          {/* Layered Flowers & Foliage converging at gather point (bottom: 98px) */}
          <div className="absolute inset-x-0 top-5 bottom-[98px] flex items-end justify-center">
            <AnimatePresence>
              {expandedStems.map((stem, idx) => {
                const { angle, heightPx, bloomSizePx, zIndex } =
                  getStemPlacement(idx, count, stem.isFoliage);
                const assetUrl = stem.transparentImageUrl || stem.imageUrl;

                return (
                  <motion.div
                    key={stem.instanceKey}
                    initial={{ opacity: 0, scale: 0.72, y: 18 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      rotate: angle,
                    }}
                    exit={{ opacity: 0, scale: 0.68, y: 14 }}
                    transition={{ type: "spring", stiffness: 250, damping: 22 }}
                    style={{
                      transformOrigin: "bottom center",
                      height: `${heightPx}px`,
                      zIndex,
                    }}
                    className="absolute bottom-0 flex flex-col items-center"
                  >
                    {/* Large Realistic / Transparent Bloom Head */}
                    {stem.transparentImageUrl ? (
                      <div
                        className="relative shrink-0 drop-shadow-[0_6px_12px_rgba(75,57,51,0.16)]"
                        style={{
                          width: `${bloomSizePx}px`,
                          height: `${bloomSizePx}px`,
                        }}
                      >
                        <Image
                          src={stem.transparentImageUrl}
                          alt={`${stem.colorName} ${stem.name}`}
                          fill
                          sizes="120px"
                          className="object-contain"
                        />
                      </div>
                    ) : assetUrl ? (
                      <div
                        className="relative shrink-0 overflow-hidden rounded-full border-[2.5px] bg-[var(--bg-ivory)] shadow-[0_6px_14px_rgba(75,57,51,0.14)]"
                        style={{
                          width: `${Math.round(bloomSizePx * 0.86)}px`,
                          height: `${Math.round(bloomSizePx * 0.86)}px`,
                          borderColor: stem.colorHex,
                        }}
                      >
                        <Image
                          src={assetUrl}
                          alt={`${stem.colorName} ${stem.name}`}
                          fill
                          sizes="100px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <svg
                        viewBox="0 0 64 64"
                        style={{
                          width: `${Math.round(bloomSizePx * 0.85)}px`,
                          height: `${Math.round(bloomSizePx * 0.85)}px`,
                        }}
                        className="shrink-0 drop-shadow-[0_4px_8px_rgba(75,57,51,0.14)]"
                        aria-label={`${stem.colorName} ${stem.name}`}
                      >
                        {stem.isFoliage ? (
                          <path
                            d="M32 58 C18 44, 14 22, 32 6 C50 22, 46 44, 32 58 Z"
                            fill={stem.colorHex || "#A5B49B"}
                            stroke="#5F7255"
                            strokeWidth="1.4"
                          />
                        ) : (
                          <g>
                            <circle cx="32" cy="18" r="12" fill={stem.colorHex} />
                            <circle cx="19" cy="29" r="12" fill={stem.colorHex} />
                            <circle cx="45" cy="29" r="12" fill={stem.colorHex} />
                            <circle cx="24" cy="43" r="12" fill={stem.colorHex} />
                            <circle cx="40" cy="43" r="12" fill={stem.colorHex} />
                            <circle cx="32" cy="31" r="8" fill="#FFF9F2" opacity="0.88" />
                          </g>
                        )}
                      </svg>
                    )}

                    {/* Converging Yarn-Wrapped Stem */}
                    <div className="-mt-2 w-[3.5px] flex-1 rounded-full bg-gradient-to-b from-[#6E8263] to-[#4E6144]" />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Front Wrapping Layer covering lower stems (z-30) */}
          {wrapperAsset ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[175px]">
              <Image
                src={wrapperAsset}
                alt={wrapper?.name ?? "Bouquet wrapper"}
                fill
                sizes="340px"
                className="object-contain object-bottom drop-shadow-[0_8px_18px_rgba(75,57,51,0.16)]"
              />
            </div>
          ) : (
            <svg
              viewBox="0 0 280 340"
              className="pointer-events-none relative z-30 h-full w-full drop-shadow-[0_6px_14px_rgba(75,57,51,0.12)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="paperFrontLeft" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={wrapperColorHex} />
                  <stop offset="100%" stopColor="#D6C6B5" />
                </linearGradient>
                <linearGradient id="paperFrontRight" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={wrapperColorHex} />
                  <stop offset="100%" stopColor="#C8B6A3" />
                </linearGradient>
              </defs>
              {/* Left & Right Overlapping Atelier Paper Folds */}
              <path
                d="M 62 192 Q 105 215 148 242 L 160 326 L 116 326 Z"
                fill="url(#paperFrontLeft)"
                stroke="#B8A693"
                strokeWidth="1"
              />
              <path
                d="M 218 192 Q 175 215 132 242 L 120 326 L 164 326 Z"
                fill="url(#paperFrontRight)"
                stroke="#B8A693"
                strokeWidth="1"
              />
            </svg>
          )}

          {/* Ribbon Layer positioned around the gather point (z-40) */}
          {ribbonAsset ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-9 z-40 mx-auto h-20 w-40">
              <Image
                src={ribbonAsset}
                alt={ribbon?.name ?? "Bouquet ribbon"}
                fill
                sizes="160px"
                className="object-contain"
              />
            </div>
          ) : (
            <svg
              viewBox="0 0 280 340"
              className="pointer-events-none absolute inset-0 z-40 h-full w-full"
              aria-hidden="true"
            >
              {/* Ribbon Wrap Band */}
              <rect
                x="108"
                y="246"
                width="64"
                height="12"
                rx="3"
                fill={ribbonColorHex}
              />
              {/* Flowing Ribbon Tails */}
              <path
                d="M 134 256 L 114 306 L 125 302 L 138 258 Z"
                fill={ribbonColorHex}
                opacity="0.92"
              />
              <path
                d="M 146 256 L 166 306 L 155 302 L 142 258 Z"
                fill={ribbonColorHex}
                opacity="0.92"
              />
              {/* Soft Satin Bow Loops */}
              <ellipse
                cx="120"
                cy="248"
                rx="18"
                ry="8"
                transform="rotate(-16 120 248)"
                fill={ribbonColorHex}
              />
              <ellipse
                cx="160"
                cy="248"
                rx="18"
                ry="8"
                transform="rotate(16 160 248)"
                fill={ribbonColorHex}
              />
              <circle cx="140" cy="251" r="6" fill={ribbonColorHex} />
            </svg>
          )}
        </div>
      )}

      {(wrapper || ribbon) && count > 0 && (
        <p className="relative z-40 mt-1 text-center text-[11px] text-[var(--text-cocoa)]">
          {wrapper ? wrapper.name : "Atelier Wrap"}
          {ribbon ? ` · ${ribbon.name}` : ""}
        </p>
      )}
    </div>
  );
}
