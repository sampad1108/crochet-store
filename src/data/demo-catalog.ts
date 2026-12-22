import type {
  Category,
  Product,
  ReelItem,
  TestimonialItem,
} from "@/types/storefront";

export const DEMO_CATEGORIES: Category[] = [
  {
    id: "cat-bouquets",
    name: "Crochet Bouquets",
    slug: "crochet-bouquets",
    eyebrow: "Signature Florals",
    description:
      "Hand-arranged heirloom bouquets wrapped in textured linen paper with satin ribbons.",
    image: "/images/collection-bouquets.jpg",
    itemCountLabel: "4 Curated Arrangements",
    featuredLayout: "tall",
  },
  {
    id: "cat-flowers",
    name: "Individual Flowers",
    slug: "individual-flowers",
    eyebrow: "Single Stems",
    description:
      "Roses, tulips, lavender sprigs, and daisies crafted to style in your favorite vase.",
    image: "/images/collection-flowers.jpg",
    itemCountLabel: "3 Stem Varieties",
    featuredLayout: "wide",
  },
  {
    id: "cat-plushies",
    name: "Plushies",
    slug: "plushies",
    eyebrow: "Heirloom Companions",
    description:
      "Soft cotton-yarn bunnies and keepsake creatures stitched with gentle expressions.",
    image: "/images/collection-plushies.jpg",
    itemCountLabel: "2 Keepsakes",
    featuredLayout: "standard",
  },
  {
    id: "cat-keychains",
    name: "Keychains",
    slug: "keychains",
    eyebrow: "Everyday Charms",
    description:
      "Miniature blooms and botanical bag charms finished with brushed brass clasps.",
    image: "/images/collection-keychains.jpg",
    itemCountLabel: "2 Pocket Charms",
    featuredLayout: "standard",
  },
  {
    id: "cat-accessories",
    name: "Accessories",
    slug: "accessories",
    eyebrow: "Wearable & Home",
    description:
      "Granny-square market totes, twisted headbands, and scalloped table coasters.",
    image: "/images/collection-accessories.jpg",
    itemCountLabel: "2 Studio Pieces",
    featuredLayout: "standard",
  },
  {
    id: "cat-gifts",
    name: "Personalized Gifts",
    slug: "personalized-gifts",
    eyebrow: "Bespoke Keepsakes",
    description:
      "Curated gift boxes with embroidered initials, custom yarn palettes, and wax-sealed notes.",
    image: "/images/collection-gifts.jpg",
    itemCountLabel: "2 Gift Sets",
    featuredLayout: "wide",
  },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: "prod-rosaline-bouquet",
    slug: "rosaline-blush-atelier-bouquet",
    title: "The Rosaline Blush Bouquet",
    subtitle: "6-stem dusty blush roses, cream tulips & sage eucalyptus",
    description:
      "Our signature keepsake arrangement, crocheted petal by petal in combed cotton yarn. Each stem features a flexible floral wire core so you can gently shape the blooms, finished in cream linen wrapping and a mocha satin bow.",
    careInstructions:
      "Dust lightly with a soft dry brush or cool hairdryer on low. Keep away from prolonged direct moisture.",
    categorySlug: "crochet-bouquets",
    categoryName: "Crochet Bouquets",
    pricePaise: 249900,
    compareAtPricePaise: 289900,
    availability: "made_to_order",
    leadTimeDays: 5,
    isCustomizable: true,
    customizationSummary: "Ribbon shade & handwritten gift card",
    customizationFields: [
      {
        label: "Ribbon Color",
        type: "select",
        options: ["Deep Mocha Satin", "Dusty Blush", "Sage Linen", "Ivory Silk"],
      },
      {
        label: "Gift Card Message",
        type: "text",
      },
    ],
    isBestSeller: true,
    occasions: ["anniversary", "valentines-day", "birthday"],
    images: [
      {
        url: "/images/hero-bouquet.jpg",
        alt: "The Rosaline Blush Bouquet wrapped in cream linen paper with mocha ribbon",
      },
      {
        url: "/images/collection-bouquets.jpg",
        alt: "Crochet flower bouquets styled in a matte ceramic vase",
      },
      {
        url: "/images/bouquet-studio-promo.jpg",
        alt: "Individual crochet petals, lavender sprigs, and wrapping details",
      },
    ],
    variants: [
      { id: "var-rosaline-6", name: "Classic 6-Stem", pricePaise: 249900, inStock: true },
      { id: "var-rosaline-9", name: "Grand 9-Stem", pricePaise: 349900, inStock: true },
    ],
    tags: ["bouquet", "rose", "tulip", "blush", "anniversary", "gift"],
    dimensions: "Approx. 36 cm tall × 24 cm wide",
    materials: "100% combed cotton yarn, floral stem wire, linen wrap",
  },
  {
    id: "prod-meadow-vase-duo",
    slug: "sunlit-meadow-ceramic-bouquet",
    title: "Sunlit Meadow Vase Bouquet",
    subtitle: "Cream daisies, blush roses & sage foliage",
    description:
      "Inspired by quiet morning gardens, this airy arrangement pairs warm ivory daisies with soft blush blooms and trailing eucalyptus leaves. Ready to place straight onto a bedside table or writing desk.",
    careInstructions:
      "Spot clean gently if needed. Store upright or in its keepsake box.",
    categorySlug: "crochet-bouquets",
    categoryName: "Crochet Bouquets",
    pricePaise: 189900,
    availability: "ready_to_ship",
    leadTimeDays: 2,
    isCustomizable: true,
    customizationSummary: "Optional gift note included",
    customizationFields: [{ label: "Gift Card Message", type: "text" }],
    isBestSeller: true,
    occasions: ["birthday", "just-because", "graduation"],
    images: [
      {
        url: "/images/collection-bouquets.jpg",
        alt: "Sunlit Meadow crochet bouquet in ceramic vase",
      },
      {
        url: "/images/collection-flowers.jpg",
        alt: "Close-up of individual crochet flower stems",
      },
    ],
    variants: [
      { id: "var-meadow-std", name: "Bouquet Only (Wrapped)", pricePaise: 189900, inStock: true },
      { id: "var-meadow-vase", name: "With Ceramic Vase", pricePaise: 239900, inStock: true },
    ],
    tags: ["daisy", "bouquet", "sage", "ready to ship"],
    dimensions: "Approx. 32 cm tall",
    materials: "Mercerized cotton yarn, steel stem wire",
  },
  {
    id: "prod-atelier-bunny",
    slug: "clara-heirloom-crochet-bunny",
    title: "Clara the Heirloom Bunny",
    subtitle: "Soft ivory cotton plushie with removable sage scarf",
    description:
      "Hand-stitched with tight, durable amigurumi tension and stuffed with hypoallergenic cloud fiber. Clara wears a tiny sage-green ribbed scarf and features embroidered eyes for timeless, child-safe charm.",
    careInstructions:
      "Hand wash gently in cool water with mild soap; air dry flat away from direct heat.",
    categorySlug: "plushies",
    categoryName: "Plushies",
    pricePaise: 159900,
    availability: "ready_to_ship",
    leadTimeDays: 2,
    isCustomizable: true,
    customizationSummary: "Scarf color & initial tag",
    customizationFields: [
      {
        label: "Scarf Shade",
        type: "select",
        options: ["Sage Green", "Dusty Blush", "Muted Lavender"],
      },
      { label: "Name / Initials on Tag", type: "text" },
    ],
    isBestSeller: true,
    occasions: ["birthday", "just-because"],
    images: [
      {
        url: "/images/collection-plushies.jpg",
        alt: "Clara the Heirloom Bunny crochet plushie with sage green scarf",
      },
      {
        url: "/images/artist-story.jpg",
        alt: "Handcrafted cotton yarn textures in the studio",
      },
    ],
    variants: [
      { id: "var-bunny-24", name: "Petite (24 cm)", pricePaise: 159900, inStock: true },
      { id: "var-bunny-32", name: "Heirloom (32 cm)", pricePaise: 209900, inStock: true },
    ],
    tags: ["bunny", "plushie", "amigurumi", "ivory", "gift"],
    dimensions: "24 cm or 32 cm seated height",
    materials: "100% organic cotton yarn, hypoallergenic polyfill",
  },
  {
    id: "prod-single-stems-trio",
    slug: "botanical-single-stem-trio",
    title: "Botanical Single Stem Trio",
    subtitle: "Choose blush rose, cream tulip, lavender, or daisy",
    description:
      "Delicate individual crochet stems crafted for minimalist bud vases, desk jars, or pairing with a handwritten letter. Each stem is thoughtfully proportioned to look natural from every angle.",
    careInstructions: "Dust gently with a dry soft cloth.",
    categorySlug: "individual-flowers",
    categoryName: "Individual Flowers",
    pricePaise: 79900,
    availability: "ready_to_ship",
    leadTimeDays: 1,
    isCustomizable: true,
    customizationSummary: "Pick your 3 stem varieties",
    customizationFields: [
      {
        label: "Stem Selection",
        type: "select",
        options: [
          "Rose + Tulip + Lavender",
          "3× Blush Roses",
          "3× Cream Tulips",
          "Daisy + Lavender + Rose",
        ],
      },
    ],
    isBestSeller: true,
    occasions: ["just-because", "graduation", "birthday"],
    images: [
      {
        url: "/images/collection-flowers.jpg",
        alt: "Individual handmade crochet rose, tulip, lavender, and daisy stems",
      },
      {
        url: "/images/bouquet-studio-promo.jpg",
        alt: "Loose crochet stems arranged on ivory stone",
      },
    ],
    variants: [
      { id: "var-stems-3", name: "Set of 3 Stems", pricePaise: 79900, inStock: true },
      { id: "var-stems-5", name: "Set of 5 Stems", pricePaise: 124900, inStock: true },
    ],
    tags: ["single flower", "tulip", "lavender", "rose", "daisy"],
    dimensions: "Approx. 28–34 cm stem length",
    materials: "Combed cotton yarn, bendable floral wire",
  },
  {
    id: "prod-botanical-keychains",
    slug: "miniature-bloom-brass-keychain",
    title: "Miniature Bloom Brass Keychain",
    subtitle: "Hand-crocheted tulip, daisy, or sage leaf charm",
    description:
      "A tiny piece of slow craft to carry every day. Crocheted with fine cotton thread and mounted on a brushed antique brass swivel clasp—ideal for totes, keys, or thoughtful party favors.",
    careInstructions: "Spot clean cotton charm gently; wipe brass hardware dry.",
    categorySlug: "keychains",
    categoryName: "Keychains",
    pricePaise: 44900,
    availability: "ready_to_ship",
    leadTimeDays: 1,
    isCustomizable: false,
    occasions: ["just-because", "graduation", "birthday"],
    images: [
      {
        url: "/images/collection-keychains.jpg",
        alt: "Handmade crochet tulip, daisy, and leaf keychains with brass clasps",
      },
    ],
    variants: [
      { id: "var-kc-tulip", name: "Blush Tulip", pricePaise: 44900, inStock: true },
      { id: "var-kc-daisy", name: "Cream Daisy", pricePaise: 44900, inStock: true },
      { id: "var-kc-leaf", name: "Sage Leaf", pricePaise: 39900, inStock: true },
    ],
    tags: ["keychain", "bag charm", "tulip", "daisy", "ready to ship"],
    dimensions: "Approx. 8 cm total drop",
    materials: "Fine mercerized cotton, antique brass clasp",
  },
  {
    id: "prod-granny-market-tote",
    slug: "meadow-granny-square-tote",
    title: "Meadow Granny-Square Tote",
    subtitle: "Warm ivory & sage botanical motif market bag",
    description:
      "Roomy, structured, and softly textured, this heirloom market tote is pieced together from hand-blocked granny squares with reinforced shoulder straps that hold their shape gracefully.",
    careInstructions: "Hand wash cold, reshape, and dry flat.",
    categorySlug: "accessories",
    categoryName: "Accessories",
    pricePaise: 219900,
    availability: "made_to_order",
    leadTimeDays: 6,
    isCustomizable: true,
    customizationSummary: "Choose accent square palette",
    customizationFields: [
      {
        label: "Palette",
        type: "select",
        options: ["Ivory & Sage", "Ivory & Dusty Blush", "Mocha & Cream"],
      },
    ],
    occasions: ["birthday", "just-because"],
    images: [
      {
        url: "/images/collection-accessories.jpg",
        alt: "Handmade crochet granny-square tote bag, sage headband, and coasters",
      },
    ],
    variants: [
      { id: "var-tote-std", name: "Everyday Medium", pricePaise: 219900, inStock: true },
    ],
    tags: ["tote", "bag", "accessory", "granny square"],
    dimensions: "36 cm × 34 cm (26 cm strap drop)",
    materials: "100% sturdy combed cotton cord yarn",
  },
  {
    id: "prod-keepsake-gift-box",
    slug: "atelier-keepsake-gift-box",
    title: "Atelier Keepsake Gift Box",
    subtitle: "Mini blush rose bouquet, cotton pouch & ribbon box",
    description:
      "Curated for unforgettable gifting. Inside a linen-textured keepsake box rests a miniature blush crochet rose posy, a hand-stitched drawstring keepsake pouch, and your message printed on cotton rag paper.",
    careInstructions: "Store keepsakes dry; spot clean pouch as needed.",
    categorySlug: "personalized-gifts",
    categoryName: "Personalized Gifts",
    pricePaise: 199900,
    availability: "made_to_order",
    leadTimeDays: 4,
    isCustomizable: true,
    customizationSummary: "Embroidered initials & gift note",
    customizationFields: [
      { label: "Initials on Pouch (up to 3)", type: "text" },
      { label: "Handwritten Note", type: "text" },
    ],
    isBestSeller: true,
    occasions: ["anniversary", "valentines-day", "birthday", "graduation"],
    images: [
      {
        url: "/images/collection-gifts.jpg",
        alt: "Opened Atelier Keepsake Gift Box with miniature crochet rose bouquet",
      },
      {
        url: "/images/hero-bouquet.jpg",
        alt: "Blush crochet rose detail",
      },
    ],
    variants: [
      { id: "var-box-blush", name: "Blush & Ivory Edition", pricePaise: 199900, inStock: true },
      { id: "var-box-lavender", name: "Lavender & Cream Edition", pricePaise: 199900, inStock: true },
    ],
    tags: ["gift box", "personalized", "anniversary", "valentines"],
    dimensions: "Box: 26 cm × 20 cm × 10 cm",
    materials: "Combed cotton yarn, linen keepsake box, satin ribbon",
  },
  {
    id: "prod-lavender-promise-bouquet",
    slug: "lavender-promise-bouquet",
    title: "Lavender Promise Bouquet",
    subtitle: "Muted lavender sprigs, cream roses & eucalyptus",
    description:
      "Calm, romantic, and deeply poetic—our Lavender Promise Bouquet pairs muted lavender florets with velvety cream crochet roses and soft sage foliage.",
    careInstructions: "Dust lightly with a dry brush.",
    categorySlug: "crochet-bouquets",
    categoryName: "Crochet Bouquets",
    pricePaise: 229900,
    availability: "made_to_order",
    leadTimeDays: 5,
    isCustomizable: true,
    customizationSummary: "Custom wrapping & gift message",
    customizationFields: [{ label: "Gift Card Message", type: "text" }],
    occasions: ["graduation", "anniversary", "just-because"],
    images: [
      {
        url: "/images/bouquet-studio-promo.jpg",
        alt: "Lavender sprigs, cream flowers, and sage foliage prepared for wrapping",
      },
      {
        url: "/images/collection-bouquets.jpg",
        alt: "Styled crochet bouquet arrangement",
      },
    ],
    variants: [
      { id: "var-lav-6", name: "Classic 6-Stem", pricePaise: 229900, inStock: true },
    ],
    tags: ["lavender", "bouquet", "graduation", "romantic"],
    dimensions: "Approx. 35 cm tall",
    materials: "Combed cotton yarn, floral wire, linen paper",
  },
];

export const DEMO_REELS: ReelItem[] = [
  {
    id: "reel-1",
    title: "Wrapping the Rosaline Bouquet",
    caption: "Watch how 6 hand-stitched blush roses come together in linen paper.",
    durationLabel: "0:24",
    posterImage: "/images/hero-bouquet.jpg",
    productSlug: "rosaline-blush-atelier-bouquet",
    isDemo: true,
  },
  {
    id: "reel-2",
    title: "Stitching Petals by Morning Light",
    caption: "Inside the studio: shaping every rose petal by hand.",
    durationLabel: "0:19",
    posterImage: "/images/artist-story.jpg",
    productSlug: "botanical-single-stem-trio",
    isDemo: true,
  },
  {
    id: "reel-3",
    title: "Meet Clara the Heirloom Bunny",
    caption: "Tying her tiny sage scarf before she ships to her new home.",
    durationLabel: "0:28",
    posterImage: "/images/collection-plushies.jpg",
    productSlug: "clara-heirloom-crochet-bunny",
    isDemo: true,
  },
  {
    id: "reel-4",
    title: "Packing a Keepsake Gift Box",
    caption: "Tissue paper, satin ribbon, and a handwritten cotton card.",
    durationLabel: "0:22",
    posterImage: "/images/collection-gifts.jpg",
    productSlug: "atelier-keepsake-gift-box",
    isDemo: true,
  },
];

export const DEMO_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test-1",
    author: "Ananya R.",
    occasion: "Anniversary Gift · Demo Review",
    quote:
      "The blush crochet roses looked even softer in person than on Instagram. It sits on our bookshelf now and still feels like the day it arrived.",
    productTitle: "The Rosaline Blush Bouquet",
    isDemo: true,
  },
  {
    id: "test-2",
    author: "Meera K.",
    occasion: "Birthday Keepsake · Demo Review",
    quote:
      "Everything from the linen wrapping to the handwritten note felt deeply personal. My sister cried happy tears opening Clara the Bunny.",
    productTitle: "Clara the Heirloom Bunny",
    isDemo: true,
  },
  {
    id: "test-3",
    author: "Rohan & Rhea",
    occasion: "Graduation · Demo Review",
    quote:
      "We wanted flowers that wouldn't wilt after the ceremony photos. The lavender and cream stems are now a permanent fixture on her desk.",
    productTitle: "Lavender Promise Bouquet",
    isDemo: true,
  },
];

export const DEMO_FAQS = [
  {
    id: "shipping",
    category: "Shipping & Lead Times",
    question: "How long does it take to craft and ship my order?",
    answer:
      "Ready-to-Ship pieces dispatch within 1–2 business days. Made-to-Order bouquets and personalized gifts take 4–6 days to crochet carefully by hand before dispatch. Nationwide shipping typically takes 3–5 business days.",
  },
  {
    id: "bouquet-custom",
    category: "Customizations & Bouquet Studio",
    question: "Can I choose specific flower colors or request a custom design?",
    answer:
      "Yes! Many products include customization options directly on the product page. You can also send a custom bouquet or bespoke design request via our Custom Orders page or directly on WhatsApp.",
  },
  {
    id: "care",
    category: "Care & Longevity",
    question: "How do I care for crochet flowers and plushies?",
    answer:
      "Crochet blooms never need water and will last for years. Dust gently with a soft dry makeup brush or a cool, low-airflow hairdryer. Keep out of direct harsh sun for extended months to preserve pastel yarn tones.",
  },
  {
    id: "returns",
    category: "Returns & Custom Policy",
    question: "What is your return policy on handmade and personalized items?",
    answer:
      "Because custom bouquets and personalized items are made specifically for you, they are non-returnable unless damaged in transit. If anything arrives less than perfect, please reach out within 48 hours of delivery with a photo.",
  },
];

/* Query-layer functions — designed to be swapped for Supabase queries in Phase 2 */

export function getCategories(): Category[] {
  return DEMO_CATEGORIES;
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return DEMO_CATEGORIES.find((c) => c.slug === slug);
}

export function getProducts(): Product[] {
  return DEMO_PRODUCTS;
}

export function getBestSellers(): Product[] {
  return DEMO_PRODUCTS.filter((p) => p.isBestSeller);
}

export function getProductBySlug(slug: string): Product | undefined {
  return DEMO_PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return DEMO_PRODUCTS.filter((p) => p.categorySlug === categorySlug);
}

export function getReels(): ReelItem[] {
  return DEMO_REELS;
}

export function getTestimonials(): TestimonialItem[] {
  return DEMO_TESTIMONIALS;
}
