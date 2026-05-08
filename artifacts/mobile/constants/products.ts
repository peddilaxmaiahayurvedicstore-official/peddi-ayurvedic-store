export interface ProductHighlight {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  quantity: string;
  price: number;
  mrp?: number;
  category: ProductCategory;
  description: string;
  benefits: string[];
  image: string | null;
  highlights?: ProductHighlight[];
  howToUse?: string;
  ingredients?: string;
  safetyInfo?: string;
  composition?: string;
  isCustom?: boolean;
}

export type ProductCategory =
  | "Powders"
  | "Raw Materials"
  | "Oils"
  | "Seeds & Herbs"
  | "Health Powders"
  | "Skin Care";

export const CATEGORIES: ProductCategory[] = [
  "Powders",
  "Raw Materials",
  "Oils",
  "Seeds & Herbs",
  "Health Powders",
  "Skin Care",
];

export const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Kasturi Pasupu Powder",
    quantity: "500g",
    price: 300,
    mrp: 400,
    category: "Powders",
    description:
      "Pure kasturi turmeric powder known for its exceptional medicinal and cosmetic properties. A prized ingredient in traditional Ayurvedic beauty rituals.",
    benefits: ["Brightens skin", "Anti-inflammatory", "Natural antiseptic"],
    image: null,
    highlights: [
      { label: "Brand", value: "Peddi Laxmaiah Ayurvedic Store" },
      { label: "Item Form", value: "Powder" },
      { label: "Product Benefits", value: "Brightens skin, Anti-inflammatory, Natural antiseptic" },
      { label: "Scent", value: "Natural Turmeric" },
      { label: "Material Type", value: "Chemical Free, Preservative Free" },
      { label: "Skin Type", value: "All" },
    ],
    howToUse:
      "Mix 1–2 teaspoons of Kasturi Pasupu with rose water or milk to form a smooth paste. Apply evenly on cleansed face. Leave for 15–20 minutes, then rinse with lukewarm water. Use 2–3 times a week for best results.",
    ingredients: "Pure Kasturi Turmeric (Curcuma aromatica)",
    safetyInfo: "For external use only. Avoid contact with eyes.",
    composition: "100% Natural Kasturi Turmeric Powder",
  },
  {
    id: "2",
    name: "Kasturi Pasupu Raw Material",
    quantity: "500g",
    price: 199,
    category: "Raw Materials",
    description:
      "Whole unprocessed kasturi turmeric rhizomes. Premium quality, sourced directly from trusted farms.",
    benefits: ["Pure & unprocessed", "Strong fragrance", "Highly medicinal"],
    image: null,
    highlights: [
      { label: "Brand", value: "Peddi Laxmaiah Ayurvedic Store" },
      { label: "Item Form", value: "Raw Whole" },
      { label: "Product Benefits", value: "Strong medicinal properties, Natural fragrance" },
      { label: "Scent", value: "Strong Turmeric" },
      { label: "Material Type", value: "100% Natural, Unprocessed" },
    ],
    safetyInfo: "Store in a cool, dry place.",
  },
  {
    id: "3",
    name: "Bhringraj Powder",
    quantity: "250g",
    price: 150,
    mrp: 200,
    category: "Powders",
    description:
      "Bhringraj (Eclipta alba) powder — the king of herbs for hair. Helps prevent hair fall and promotes lustrous, thick hair growth.",
    benefits: ["Reduces hair fall", "Promotes hair growth", "Nourishes scalp"],
    image: null,
    highlights: [
      { label: "Brand", value: "Peddi Laxmaiah Ayurvedic Store" },
      { label: "Item Form", value: "Powder" },
      { label: "Product Benefits", value: "Reduces hair fall, Promotes hair growth, Nourishes scalp" },
      { label: "Target Body Part", value: "Hair, Scalp" },
      { label: "Material Type", value: "Chemical Free, Organic" },
    ],
    howToUse:
      "Mix Bhringraj powder with warm coconut oil or water to form a paste. Apply to scalp and hair roots. Leave for 30–45 minutes, then wash with mild shampoo. Use twice a week for best results.",
    ingredients: "Bhringraj (Eclipta alba) — 100% pure dried herb powder",
    safetyInfo: "For external use only.",
  },
  {
    id: "4",
    name: "Diabetes Powder",
    quantity: "100g",
    price: 250,
    category: "Health Powders",
    description:
      "A carefully crafted Ayurvedic blend of herbs traditionally used to support healthy blood sugar levels. Consult before use.",
    benefits: [
      "Supports blood sugar",
      "Natural herbal blend",
      "Time-tested formula",
    ],
    image: null,
    highlights: [
      { label: "Brand", value: "Peddi Laxmaiah Ayurvedic Store" },
      { label: "Item Form", value: "Powder" },
      { label: "Product Benefits", value: "Supports healthy blood sugar levels" },
      { label: "Active Ingredients", value: "Bitter Gourd, Fenugreek, Jamun seed, Gurmar" },
      { label: "Material Type", value: "Herbal, Natural" },
    ],
    howToUse:
      "Take 1/2 teaspoon with warm water twice daily before meals. Consult a physician before starting any herbal supplement regimen.",
    ingredients:
      "Bitter Gourd (Momordica charantia), Fenugreek (Trigonella foenum-graecum), Jamun Seed (Syzygium cumini), Gurmar (Gymnema sylvestre)",
    safetyInfo:
      "Consult your physician before use. Not a substitute for prescribed medication. Keep out of reach of children.",
  },
  {
    id: "5",
    name: "Head Bath Powder",
    quantity: "250g",
    price: 150,
    category: "Powders",
    description:
      "Traditional herbal hair wash powder. A chemical-free, natural alternative to shampoo that cleanses, conditions, and strengthens hair.",
    benefits: ["Chemical-free", "Deep cleansing", "Strengthens hair"],
    image: null,
    highlights: [
      { label: "Brand", value: "Peddi Laxmaiah Ayurvedic Store" },
      { label: "Item Form", value: "Powder" },
      { label: "Product Benefits", value: "Deep cleansing, Conditions hair, Chemical-free" },
      { label: "Target Body Part", value: "Hair, Scalp" },
      { label: "Scent", value: "Natural Herbal" },
      { label: "Material Type", value: "Chemical Free, Sulphate Free" },
    ],
    howToUse:
      "Mix 2–3 tablespoons with water to form a paste. Apply to wet hair and scalp, massage gently, and rinse thoroughly. Use as a replacement for shampoo.",
    ingredients: "Shikakai, Reetha (Soap Nut), Amla, Hibiscus, Bhringraj",
    safetyInfo: "For external use only. Avoid contact with eyes.",
  },
  {
    id: "6",
    name: "Sabja Jingalu (Basil Seeds)",
    quantity: "100g",
    price: 50,
    category: "Seeds & Herbs",
    description:
      "Sweet basil seeds (tukmaria/falooda seeds) — packed with fiber, minerals, and cooling properties. Great for digestion and weight management.",
    benefits: ["Cooling effect", "Aids digestion", "Rich in fiber"],
    image: null,
  },
  {
    id: "7",
    name: "Kalonji Black Seeds",
    quantity: "100g",
    price: 50,
    category: "Seeds & Herbs",
    description:
      "Nigella sativa seeds — known as the 'blessed seed'. Used for centuries in Ayurveda and Unani medicine for immunity and overall health.",
    benefits: ["Boosts immunity", "Anti-oxidant", "Supports respiratory health"],
    image: null,
  },
  {
    id: "8",
    name: "Tella Avallu (White Sesame)",
    quantity: "250g",
    price: 99,
    category: "Seeds & Herbs",
    description:
      "Premium white sesame seeds rich in calcium, healthy fats, and antioxidants. A versatile ingredient in cooking and traditional remedies.",
    benefits: ["Rich in calcium", "Heart healthy", "Bone strength"],
    image: null,
  },
  {
    id: "9",
    name: "Height Increase Powder",
    quantity: "100g",
    price: 300,
    category: "Health Powders",
    description:
      "A traditional Ayurvedic formulation with herbs known to support bone density and natural growth in younger individuals.",
    benefits: ["Supports bone health", "Natural growth", "Ashwagandha-based"],
    image: null,
  },
  {
    id: "10",
    name: "Pati Ka Bellam Raw Material",
    quantity: "250g",
    price: 50,
    category: "Raw Materials",
    description:
      "Natural jaggery — unrefined cane sugar with rich mineral content. Used as a healthier alternative to refined sugar.",
    benefits: ["Rich in minerals", "Natural sweetener", "Digestive aid"],
    image: null,
  },
  {
    id: "11",
    name: "Soona Mukki Aku",
    quantity: "100g",
    price: 60,
    category: "Seeds & Herbs",
    description:
      "Dried Soona Mukhi (Senna) leaves — a traditional Ayurvedic herb widely used for natural digestion support.",
    benefits: ["Natural laxative", "Digestive support", "Traditional remedy"],
    image: null,
  },
  {
    id: "12",
    name: "Soona Mukki Masala Powder",
    quantity: "100g",
    price: 99,
    category: "Powders",
    description:
      "Processed Soona Mukhi herb powder — ready to use for digestive wellness. Convenient and effective.",
    benefits: ["Easy to use", "Digestive care", "Ayurvedic blend"],
    image: null,
  },
  {
    id: "13",
    name: "Sunni Pindi",
    quantity: "250g",
    price: 99,
    category: "Powders",
    description:
      "Traditional bath powder made from chickpea flour and herbs. A gentle, natural body scrub and cleanser used for generations.",
    benefits: ["Natural scrub", "Skin softening", "Chemical-free bath"],
    image: null,
  },
  {
    id: "14",
    name: "Bhringraj Hair Oil",
    quantity: "100ml",
    price: 199,
    mrp: 250,
    category: "Oils",
    description:
      "Cold-pressed Bhringraj hair oil infused with traditional Ayurvedic herbs. Deeply nourishes roots and promotes healthy, thick hair growth.",
    benefits: ["Prevents hair fall", "Promotes growth", "Deep nourishment"],
    image: null,
    highlights: [
      { label: "Brand", value: "Peddi Laxmaiah Ayurvedic Store" },
      { label: "Item Form", value: "Oil" },
      { label: "Product Benefits", value: "Prevents hair fall, Promotes growth, Deep nourishment" },
      { label: "Scent", value: "Natural Herbal" },
      { label: "Target Body Part", value: "Hair, Scalp" },
      { label: "Material Type", value: "Chemical Free, Natural" },
    ],
    howToUse:
      "Warm the oil slightly. Apply to scalp and hair, massaging gently in circular motions. Leave overnight for best results. Wash with mild shampoo the next morning. Use 2–3 times a week.",
    ingredients: "Bhringraj extract, Cold-pressed Sesame Oil, Coconut Oil base, Brahmi, Amla",
    safetyInfo: "For external use only.",
  },
  {
    id: "15",
    name: "Mandara Hair Oil",
    quantity: "100ml",
    price: 199,
    category: "Oils",
    description:
      "Hibiscus (Mandara) infused hair oil — a time-honored Ayurvedic recipe for conditioning, strengthening, and adding a natural shine.",
    benefits: ["Conditions hair", "Adds shine", "Hibiscus-enriched"],
    image: null,
  },
  {
    id: "16",
    name: "Henna Mix Powder",
    quantity: "250g",
    price: 120,
    category: "Powders",
    description:
      "Natural henna blended with Ayurvedic herbs for deep conditioning, coloring, and scalp health. No harmful chemicals.",
    benefits: ["Natural color", "Deep conditioning", "Scalp care"],
    image: null,
  },
  {
    id: "17",
    name: "Paccha Karpuram (Edible Camphor)",
    quantity: "50g",
    price: 120,
    category: "Seeds & Herbs",
    description:
      "Pure edible (food-grade) camphor used in cooking, worship, and traditional medicine. Fresh and aromatic.",
    benefits: ["Food grade", "Aromatic", "Multi-purpose"],
    image: null,
  },
  {
    id: "18",
    name: "Pudhina Phool (Mint Flower)",
    quantity: "50g",
    price: 150,
    category: "Seeds & Herbs",
    description:
      "Dried peppermint flowers prized for their strong aroma and cooling properties. Used in teas, remedies, and aromatherapy.",
    benefits: ["Cooling & refreshing", "Digestive aid", "Aromatic"],
    image: null,
  },
  {
    id: "19",
    name: "Ajvan Phool (Carom Flower)",
    quantity: "50g",
    price: 120,
    category: "Seeds & Herbs",
    description:
      "Aromatic ajwain (carom) flower buds — excellent for digestive health, bloating, and gas relief.",
    benefits: ["Relieves bloating", "Digestive health", "Aromatic spice"],
    image: null,
  },
  {
    id: "20",
    name: "Mudha Karpooram (Camphor)",
    quantity: "50g",
    price: 70,
    category: "Seeds & Herbs",
    description:
      "Traditional camphor used for religious rituals, air purification, and natural pest repellent.",
    benefits: ["Purifies air", "Religious use", "Natural repellent"],
    image: null,
  },
  {
    id: "21",
    name: "Massage Oil",
    quantity: "100ml",
    price: 250,
    category: "Oils",
    description:
      "Therapeutic Ayurvedic massage oil blended with warming herbs. Relieves muscle pain, improves circulation, and relaxes the body.",
    benefits: ["Relieves muscle pain", "Improves circulation", "Deep relaxation"],
    image: null,
  },
  {
    id: "22",
    name: "Amrutha Dhara Oil",
    quantity: "50ml",
    price: 199,
    category: "Oils",
    description:
      "The legendary Amrutha Dhara — a powerful multi-purpose Ayurvedic oil for headache, cold, indigestion, and skin issues.",
    benefits: ["Headache relief", "Cold & cough", "Multi-purpose"],
    image: null,
  },
  {
    id: "23",
    name: "Constipation Powder",
    quantity: "100g",
    price: 120,
    category: "Health Powders",
    description:
      "A gentle herbal blend for natural relief from constipation. Safe, effective, and free from harsh chemicals.",
    benefits: ["Natural relief", "Gentle on stomach", "Herbal formula"],
    image: null,
  },
  {
    id: "24",
    name: "Gastric Powder",
    quantity: "100g",
    price: 220,
    category: "Health Powders",
    description:
      "Traditional Ayurvedic powder for managing acidity, gas, and indigestion. Provides fast and lasting comfort.",
    benefits: ["Acidity relief", "Reduces gas", "Soothes digestion"],
    image: null,
  },
  {
    id: "25",
    name: "Face Pack Powder",
    quantity: "100g",
    price: 350,
    mrp: 450,
    category: "Skin Care",
    description:
      "A luxurious Ayurvedic face pack blended with sandalwood, turmeric, and herbs for glowing, radiant skin.",
    benefits: ["Glowing skin", "Reduces blemishes", "Natural glow"],
    image: null,
    highlights: [
      { label: "Brand", value: "Peddi Laxmaiah Ayurvedic Store" },
      { label: "Item Form", value: "Powder" },
      { label: "Product Benefits", value: "Glowing skin, Reduces blemishes, Even skin tone" },
      { label: "Scent", value: "Natural Sandalwood" },
      { label: "Skin Type", value: "All" },
      { label: "Material Type", value: "Chemical Free, Natural" },
    ],
    howToUse:
      "Mix 2 teaspoons with rose water or milk. Apply on face and neck. Leave for 15–20 minutes. Wash with cold water. Use twice weekly for glowing skin.",
    ingredients: "Sandalwood (Chandan), Kasturi Turmeric, Multani Mitti, Rose Petal Powder, Neem",
    safetyInfo: "For external use only. Patch test recommended for sensitive skin.",
  },
  {
    id: "26",
    name: "Pigmentation Marks Powder",
    quantity: "100g",
    price: 500,
    mrp: 650,
    category: "Skin Care",
    description:
      "Powerful Ayurvedic formula to reduce pigmentation, dark spots, and uneven skin tone. Premium herbal ingredients.",
    benefits: ["Fades dark spots", "Even skin tone", "Premium formula"],
    image: null,
    highlights: [
      { label: "Brand", value: "Peddi Laxmaiah Ayurvedic Store" },
      { label: "Item Form", value: "Powder" },
      { label: "Product Benefits", value: "Fades dark spots, Evens skin tone, Reduces pigmentation" },
      { label: "Skin Type", value: "All" },
      { label: "Active Ingredients", value: "Antioxidant, Strong anti-inflammatory" },
      { label: "Material Type", value: "Chemical Free, Natural" },
    ],
    howToUse:
      "Mix with rose water to form a paste. Apply on affected areas. Leave for 20 minutes and rinse. Use daily for visible results in 4–6 weeks.",
    ingredients: "Kojic Acid (natural), Turmeric extract, Licorice root, Sandalwood, Papaya enzyme",
    safetyInfo: "For external use only. Avoid sun exposure after application.",
  },
];
