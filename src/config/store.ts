export const STORE_CONFIG = {
  brand: {
    name: "Petal & Thread",
    tagline: "Slow-crafted crochet florals & heirloom gifts",
    wordmarkSubtitle: "Handmade Atelier",
  },
  features: {
    // Hidden on production storefront until genuine customer reviews are supplied
    showTestimonials: false,
  },
  currency: {
    code: "INR",
    symbol: "₹",
    freeShippingThresholdPaise: 199900, // ₹1,999
    flatShippingPaise: 9900, // ₹99
  },
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
    whatsappNumberDigits: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
    whatsappDisplay: process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY ?? "",
    instagramUsername: process.env.NEXT_PUBLIC_INSTAGRAM_USERNAME ?? "",
    instagramHandle: process.env.NEXT_PUBLIC_INSTAGRAM_USERNAME
      ? `@${process.env.NEXT_PUBLIC_INSTAGRAM_USERNAME}`
      : "",
    instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_USERNAME
      ? `https://instagram.com/${process.env.NEXT_PUBLIC_INSTAGRAM_USERNAME}`
      : "",
    studioCity: "Handcrafted in India · Shipping Nationwide",
  },
  announcements: [
    "Crocheted to order in small batches · Order directly via WhatsApp or Instagram",
    "Personalized color palettes & bespoke keepsakes crafted with care",
  ],
  navigation: [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "Collections", href: "/collections" },
    { label: "Build Your Bouquet", href: "/bouquet-studio" },
    { label: "Custom Orders", href: "/custom-orders" },
    { label: "Our Story", href: "/about" },
  ],
  trustStrip: [
    {
      title: "100% Handmade",
      description: "Every petal, leaf, and stitch is crocheted by hand—never machine-knit.",
    },
    {
      title: "Made with Love",
      description: "Crafted slowly in small batches using soft, lasting cotton-blend yarns.",
    },
    {
      title: "Personalized for You",
      description: "Custom color palettes, initials, and handwritten gift notes.",
    },
    {
      title: "Carefully Packed",
      description: "Tissue-wrapped in keepsake boxes so every bloom arrives pristine.",
    },
  ],
  howToOrder: [
    {
      step: "01",
      title: "Choose your favourite",
      description:
        "Explore our crochet bouquets, single stems, plushies, or personalized keepsakes.",
    },
    {
      step: "02",
      title: "Make it yours",
      description:
        "Select your preferred size, color palette, and add a handwritten gift note.",
    },
    {
      step: "03",
      title: "Send your order on WhatsApp",
      description:
        "Share your pre-filled enquiry on WhatsApp (or copy & send via Instagram DM).",
    },
    {
      step: "04",
      title: "We confirm and handcraft your creation",
      description:
        "We personally confirm availability, delivery, and payment before stitching your piece.",
    },
  ],
  occasions: [
    {
      slug: "birthday",
      title: "Birthday",
      subtitle: "Blooms that outlast the celebration",
      image: "/images/collection-plushies.jpg",
      accent: "blush" as const,
    },
    {
      slug: "anniversary",
      title: "Anniversary",
      subtitle: "Heirloom keepsakes for shared milestones",
      image: "/images/hero-bouquet.jpg",
      accent: "sage" as const,
    },
    {
      slug: "valentines-day",
      title: "Valentine's Day",
      subtitle: "Romantic stems stitched to never wilt",
      image: "/images/collection-gifts.jpg",
      accent: "blush" as const,
    },
    {
      slug: "graduation",
      title: "Graduation",
      subtitle: "Cheerful bouquets for bright new chapters",
      image: "/images/bouquet-studio-promo.jpg",
      accent: "lavender" as const,
    },
    {
      slug: "just-because",
      title: "Just Because",
      subtitle: "Small tokens of warmth for ordinary days",
      image: "/images/collection-flowers.jpg",
      accent: "sage" as const,
    },
  ],
  artistStory: {
    eyebrow: "Behind the Hook",
    heading: "Slow stitches, lasting warmth.",
    paragraphs: [
      "Petal & Thread began at a sunlit studio table with a single wooden crochet hook, a skein of blush cotton yarn, and the wish to create flowers that hold their beauty long after fresh petals would fade.",
      "Every stem is shaped petal by petal—wired gently for natural movement, paired with soft sage leaves, and wrapped in textured linen paper so your gift feels deeply personal from the moment it is untied.",
    ],
    ctaLabel: "Read Our Story",
    ctaHref: "/about",
    image: "/images/artist-story.jpg",
  },
  footer: {
    shopLinks: [
      { label: "Shop All", href: "/shop" },
      { label: "Collections", href: "/collections" },
      { label: "Build Your Bouquet", href: "/bouquet-studio" },
      { label: "Custom Orders", href: "/custom-orders" },
      { label: "Wishlist", href: "/wishlist" },
    ],
    supportLinks: [
      { label: "FAQs & Care Guide", href: "/faqs" },
      { label: "Our Story", href: "/about" },
      { label: "Contact Studio", href: "/contact" },
    ],
    policyLinks: [
      { label: "Shipping & Lead Times", href: "/faqs#shipping" },
      { label: "Returns & Custom Policy", href: "/faqs#returns" },
      { label: "Yarn Care Instructions", href: "/faqs#care" },
    ],
  },
} as const;
