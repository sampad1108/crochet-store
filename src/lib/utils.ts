import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats integer minor units (paise) into INR display string.
 * Stored as integer minor units per architecture spec.
 */
export function formatPrice(pricePaise: number, currencySymbol = "₹"): string {
  const major = Math.round(pricePaise / 100);
  return `${currencySymbol}${major.toLocaleString("en-IN")}`;
}

export function formatAvailabilityLabel(
  availability: "ready_to_ship" | "made_to_order",
  leadTimeDays: number
): string {
  if (availability === "ready_to_ship") {
    return "Ready to Ship";
  }
  return `Made to Order · ${leadTimeDays} days`;
}
