import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { generateEnquiryRef } from "@/lib/enquiry";

interface IncomingItem {
  productId: string;
  slug: string;
  title: string;
  variantId?: string;
  variantName: string;
  customizationNote?: string;
  selectedCustomizations?: Record<string, string>;
  bouquetSelections?: { componentId: string; quantity: number }[];
  quantity: number;
  unitPricePaise: number;
}

const recentSubmissionHashes = new Map<string, number>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const channel = body?.channel;
    const items = body?.items as IncomingItem[] | undefined;
    const giftMessage =
      typeof body?.giftMessage === "string" ? body.giftMessage.slice(0, 500) : "";
    const customerNotes =
      typeof body?.customerNotes === "string"
        ? body.customerNotes.slice(0, 1000)
        : "";

    if (
      (channel !== "whatsapp" &&
        channel !== "instagram" &&
        channel !== "custom_form") ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 30
    ) {
      return NextResponse.json(
        { error: "Invalid enquiry payload." },
        { status: 400 }
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex");

    // Prevent accidental rapid duplicate clicks within 15 seconds
    const dedupeKey = crypto
      .createHash("sha256")
      .update(`${ipHash}:${channel}:${JSON.stringify(items)}:${giftMessage}`)
      .digest("hex");
    const lastTime = recentSubmissionHashes.get(dedupeKey);
    if (lastTime && Date.now() - lastTime < 15_000) {
      return NextResponse.json(
        { error: "Duplicate enquiry submission. Please wait a moment." },
        { status: 429 }
      );
    }
    recentSubmissionHashes.set(dedupeKey, Date.now());

    const enquiryRef =
      typeof body?.enquiryRef === "string" && body.enquiryRef.startsWith("PT-ENQ-")
        ? body.enquiryRef
        : generateEnquiryRef();

    const adminClient = createSupabaseAdminClient();
    if (!adminClient) {
      // Service role key not configured yet — allow frontend messaging flow without failing
      return NextResponse.json({
        persisted: false,
        enquiryRef,
        reason: "service_role_not_configured",
      });
    }

    // Server-side price & availability validation against published products & bouquet_components
    const productIds = items
      .map((i) => i.productId)
      .filter((id) => /^[0-9a-f-]{36}$/i.test(id));

    const bouquetCompIds = items
      .flatMap((i) => (i.bouquetSelections ?? []).map((b) => b.componentId))
      .filter((id) => /^[0-9a-f-]{36}$/i.test(id));

    const [{ data: dbProducts }, { data: dbBouquetComps }] = await Promise.all([
      productIds.length
        ? adminClient
            .from("products")
            .select(
              "id, slug, title, price_paise, status, product_variants(id, name, price_override_paise), product_customization_options(id, label, additional_price_paise)"
            )
            .in("id", productIds)
            .eq("status", "published")
        : Promise.resolve({ data: [] }),
      bouquetCompIds.length
        ? adminClient
            .from("bouquet_components")
            .select("id, price_paise, is_available, is_visible, is_archived")
            .in("id", bouquetCompIds)
            .eq("is_visible", true)
            .eq("is_available", true)
            .eq("is_archived", false)
        : Promise.resolve({ data: [] }),
    ]);

    const productMap = new Map(
      (dbProducts ?? []).map((p) => [p.id, p])
    );
    const bouquetCompMap = new Map(
      (dbBouquetComps ?? []).map((b) => [b.id, b])
    );

    let estimatedTotalPaise = 0;
    const validatedItems = items.map((item) => {
      const qty = Math.max(1, Math.min(50, Math.floor(Number(item.quantity) || 1)));
      const dbProd = productMap.get(item.productId);
      let unitPrice = Math.max(0, Math.floor(Number(item.unitPricePaise) || 0));
      let titleSnapshot = String(item.title || "").slice(0, 200);
      let slugSnapshot = String(item.slug || "").slice(0, 200);

      if (
        item.productId === "custom-bouquet" &&
        Array.isArray(item.bouquetSelections) &&
        item.bouquetSelections.length > 0
      ) {
        let verifiedBouquetTotal = 0;
        for (const sel of item.bouquetSelections) {
          const comp = bouquetCompMap.get(sel.componentId);
          if (comp) {
            const compQty = Math.max(1, Math.min(24, Math.floor(sel.quantity || 1)));
            verifiedBouquetTotal += comp.price_paise * compQty;
          }
        }
        if (verifiedBouquetTotal > 0) {
          unitPrice = verifiedBouquetTotal;
        }
      } else if (dbProd) {
        titleSnapshot = dbProd.title;
        slugSnapshot = dbProd.slug;
        const matchedVariant = (
          dbProd.product_variants as {
            id: string;
            name: string;
            price_override_paise: number | null;
          }[]
        )?.find((v) => v.id === item.variantId || v.name === item.variantName);

        const baseOrVariantPrice =
          matchedVariant?.price_override_paise ?? dbProd.price_paise;

        let customizationExtra = 0;
        const customOpts = (dbProd.product_customization_options ?? []) as {
          id: string;
          label: string;
          additional_price_paise: number;
        }[];

        if (item.selectedCustomizations && customOpts.length > 0) {
          for (const opt of customOpts) {
            const val = item.selectedCustomizations[opt.label];
            if (typeof val === "string" && val.trim() !== "") {
              customizationExtra += opt.additional_price_paise || 0;
            }
          }
        }

        unitPrice = baseOrVariantPrice + customizationExtra;
      }

      const lineTotal = unitPrice * qty;
      estimatedTotalPaise += lineTotal;

      return {
        product_id: dbProd ? dbProd.id : null,
        product_slug_snapshot: slugSnapshot,
        product_title_snapshot: titleSnapshot,
        variant_snapshot: String(item.variantName || "Standard").slice(0, 120),
        customization_snapshot_json: item.customizationNote
          ? { note: String(item.customizationNote).slice(0, 500) }
          : null,
        quantity: qty,
        unit_price_paise: unitPrice,
        line_total_paise: lineTotal,
      };
    });

    const { data: insertedEnquiry, error: insertError } = await adminClient
      .from("enquiries")
      .insert({
        enquiry_ref: enquiryRef,
        channel,
        status: "enquiry_initiated",
        estimated_total_paise: estimatedTotalPaise,
        gift_message: giftMessage || null,
        customer_notes: customerNotes || null,
        ip_hash: ipHash,
      })
      .select("id")
      .single();

    if (insertError || !insertedEnquiry) {
      return NextResponse.json(
        { persisted: false, enquiryRef, error: "Could not save enquiry." },
        { status: 500 }
      );
    }

    await adminClient.from("enquiry_items").insert(
      validatedItems.map((vi) => ({
        ...vi,
        enquiry_id: insertedEnquiry.id,
      }))
    );

    if (channel === "whatsapp" || channel === "instagram") {
      await adminClient.from("analytics_events").insert({
        event_type: channel === "whatsapp" ? "whatsapp_click" : "instagram_click",
        product_id: validatedItems[0]?.product_id ?? null,
        enquiry_id: insertedEnquiry.id,
      });
    }

    return NextResponse.json({
      persisted: true,
      enquiryId: insertedEnquiry.id,
      enquiryRef,
      estimatedTotalPaise,
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error processing enquiry." },
      { status: 500 }
    );
  }
}
