import { STORE_CONFIG } from "@/config/store";
import { formatPrice } from "@/lib/utils";

export interface EnquiryLineItem {
  productId: string; // Retained internally for server validation; omitted from customer message
  slug: string;
  title: string;
  variantName: string;
  customizationNote?: string;
  selectedCustomizations?: Record<string, string>;
  bouquetSelections?: { componentId: string; quantity: number }[];
  quantity: number;
  unitPricePaise: number;
}

export interface StructuredEnquiryInput {
  enquiryRef: string;
  items: EnquiryLineItem[];
  giftMessage?: string;
  occasion?: string;
  preferredDeliveryDate?: string;
  customerNotes?: string;
  siteOrigin?: string;
}

export function generateEnquiryRef(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `PT-ENQ-${y}${m}${d}-${rand}`;
}

export function isWhatsAppConfigured(
  phoneDigits: string = STORE_CONFIG.contact.whatsappNumberDigits
): boolean {
  const cleanDigits = phoneDigits.replace(/\D/g, "");
  return cleanDigits.length >= 10;
}

export function buildStructuredEnquiryMessage({
  enquiryRef,
  items,
  giftMessage,
  occasion,
  preferredDeliveryDate,
  customerNotes,
  siteOrigin,
}: StructuredEnquiryInput): string {
  const origin =
    siteOrigin ||
    (typeof window !== "undefined"
      ? window.location.origin
      : "https://petalandthread.studio");

  const lines: string[] = [
    `Hello ${STORE_CONFIG.brand.name}! I would like to place an order enquiry.`,
    ``,
    `Enquiry Ref: ${enquiryRef}`,
    `--------------------------------`,
  ];

  let estimatedTotalPaise = 0;

  items.forEach((item, index) => {
    const lineTotalPaise = item.unitPricePaise * item.quantity;
    estimatedTotalPaise += lineTotalPaise;
    const productUrl = `${origin}/products/${item.slug}`;

    lines.push(`${index + 1}. ${item.title}`);
    lines.push(`   Option: ${item.variantName}`);
    if (item.customizationNote && item.customizationNote.trim()) {
      lines.push(`   Customization: ${item.customizationNote.trim()}`);
    }
    lines.push(`   Quantity: ${item.quantity}`);
    lines.push(`   Price: ${formatPrice(item.unitPricePaise)} each`);
    lines.push(`   Subtotal: ${formatPrice(lineTotalPaise)}`);
    lines.push(`   Link: ${productUrl}`);
    lines.push(``);
  });

  lines.push(`--------------------------------`);
  lines.push(`Estimated Total: ${formatPrice(estimatedTotalPaise)}`);

  if (occasion && occasion.trim()) {
    lines.push(`Occasion: ${occasion.trim()}`);
  }
  if (preferredDeliveryDate && preferredDeliveryDate.trim()) {
    lines.push(`Preferred Delivery Date: ${preferredDeliveryDate.trim()}`);
  }
  if (giftMessage && giftMessage.trim()) {
    lines.push(`Gift Message: "${giftMessage.trim()}"`);
  }
  if (customerNotes && customerNotes.trim()) {
    lines.push(`Additional Notes: ${customerNotes.trim()}`);
  }

  lines.push(``);
  lines.push(
    `Please confirm availability, delivery charges, and payment details.`
  );

  return lines.join("\n");
}

export function buildWhatsAppUrl(
  message: string,
  phoneDigits: string = STORE_CONFIG.contact.whatsappNumberDigits
): string | null {
  const cleanDigits = phoneDigits.replace(/\D/g, "");
  if (cleanDigits.length < 10) return null;
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function buildInstagramDmUrl(
  username: string = STORE_CONFIG.contact.instagramUsername
): string {
  const clean = username.replace(/^@/, "").trim();
  return `https://ig.me/m/${clean}`;
}

export function buildInstagramProfileUrl(
  username: string = STORE_CONFIG.contact.instagramUsername
): string {
  const clean = username.replace(/^@/, "").trim();
  return `https://instagram.com/${clean}`;
}
