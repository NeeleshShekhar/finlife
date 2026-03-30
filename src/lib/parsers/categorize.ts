// ────────────────────────────────────────────────────────────────────────────
// Deterministic transaction categorizer — keyword-based heuristics
// ────────────────────────────────────────────────────────────────────────────

type TransactionCategory =
  | "SALARY"
  | "FREELANCE_INCOME"
  | "INVESTMENT_RETURN"
  | "FOOD"
  | "TRANSPORT"
  | "RENT"
  | "EMI"
  | "INVESTMENT"
  | "INSURANCE"
  | "UTILITIES"
  | "SHOPPING"
  | "ENTERTAINMENT"
  | "HEALTH"
  | "EDUCATION"
  | "TRAVEL"
  | "TRANSFER"
  | "OTHER";

interface CategoryRule {
  category: TransactionCategory;
  keywords: string[];
}

const CATEGORY_RULES: CategoryRule[] = [
  {
    category: "SALARY",
    keywords: [
      "salary", "sal credit", "sal cr", "payroll", "employer", "monthly pay",
      "stipend", "wage",
    ],
  },
  {
    category: "FREELANCE_INCOME",
    keywords: [
      "freelance", "consulting", "client payment", "professional fee",
      "invoice payment",
    ],
  },
  {
    category: "RENT",
    keywords: [
      "rent", "house rent", "accommodation", "pg payment", "hostel",
      "landlord", "rental",
    ],
  },
  {
    category: "EMI",
    keywords: [
      "emi", "loan ded", "equated monthly", "home loan", "car loan",
      "personal loan", "education loan", "loan repay",
    ],
  },
  {
    category: "INSURANCE",
    keywords: [
      "insurance", "lic", "premium", "policy", "term plan", "health cover",
      "star health", "hdfc life", "icici pru", "max life",
    ],
  },
  {
    category: "INVESTMENT",
    keywords: [
      "mutual fund", "sip", "zerodha", "groww", "kuvera", "coin",
      "nps", "ppf", "stocks", "shares", "direct equity", "mf purchase",
      "investment", "fi money", "smallcase",
    ],
  },
  {
    category: "INVESTMENT_RETURN",
    keywords: [
      "dividend", "interest credited", "int credit", "fd interest",
      "mf redemption",
    ],
  },
  {
    category: "FOOD",
    keywords: [
      "swiggy", "zomato", "dominos", "mcdonald", "kfc", "pizza hut",
      "restaurant", "cafe", "starbucks", "blinkit", "bigbasket",
      "zepto", "dmart", "grocery", "supermarket", "dining", "food",
      "bakery", "milk", "instamart",
    ],
  },
  {
    category: "TRANSPORT",
    keywords: [
      "uber", "ola", "rapido", "metro", "petrol", "fuel", "parking",
      "fastag", "toll", "auto", "cab", "diesel", "bp ", "hp ",
      "indian oil", "shell",
    ],
  },
  {
    category: "SHOPPING",
    keywords: [
      "amazon", "flipkart", "myntra", "meesho", "nykaa", "ajio",
      "shopping", "mall", "reliance", "tata cliq", "snapdeal",
      "croma", "vijay sales",
    ],
  },
  {
    category: "ENTERTAINMENT",
    keywords: [
      "netflix", "prime video", "hotstar", "disney", "spotify", "gaana",
      "cinema", "pvr", "inox", "bookmyshow", "subscription", "youtube",
      "gaming", "playstation", "xbox", "steam",
    ],
  },
  {
    category: "TRAVEL",
    keywords: [
      "irctc", "makemytrip", "goibibo", "cleartrip", "hotel",
      "flight", "air india", "indigo", "spicejet", "vistara",
      "booking.com", "airbnb", "oyo", "yatra", "travel",
    ],
  },
  {
    category: "UTILITIES",
    keywords: [
      "electricity", "gas bill", "water bill", "bsnl", "jio", "airtel",
      "vodafone", "vi ", "broadband", "wifi", "internet", "mobile recharge",
      "dth", "tata play", "municipal", "society maintenance",
    ],
  },
  {
    category: "HEALTH",
    keywords: [
      "pharmacy", "hospital", "clinic", "medplus", "apollo", "1mg",
      "medicine", "medical", "lab test", "diagnostic", "doctor",
      "dentist", "pharma", "netmeds",
    ],
  },
  {
    category: "EDUCATION",
    keywords: [
      "school", "college", "university", "fees", "tuition", "coaching",
      "udemy", "coursera", "skillshare", "unacademy", "byju",
      "education",
    ],
  },
  {
    category: "TRANSFER",
    keywords: [
      "upi transfer", "neft to", "imps to", "rtgs to", "fund transfer",
      "self transfer",
    ],
  },
];

export interface CategorizeResult {
  category: TransactionCategory;
  confidence: "high" | "low";
  matchedKeyword?: string;
}

/**
 * Categorize a transaction description using deterministic keyword matching.
 * Returns the best matching category + confidence level.
 */
export function categorizeTransaction(description: string): CategorizeResult {
  const lower = description.toLowerCase().trim();

  for (const rule of CATEGORY_RULES) {
    for (const keyword of rule.keywords) {
      if (lower.includes(keyword)) {
        return {
          category: rule.category,
          confidence: "high",
          matchedKeyword: keyword,
        };
      }
    }
  }

  return { category: "OTHER", confidence: "low" };
}

/**
 * Normalize a description to extract a merchant name (simple heuristic).
 */
export function extractMerchantName(description: string): string | null {
  const lower = description.toLowerCase();
  const merchants = [
    "swiggy", "zomato", "amazon", "flipkart", "uber", "ola",
    "netflix", "spotify", "zerodha", "groww", "myntra", "bigbasket",
    "blinkit", "irctc", "makemytrip", "apollo", "1mg", "jio",
    "airtel", "starbucks", "dominos", "hotstar",
  ];
  for (const m of merchants) {
    if (lower.includes(m)) return m.charAt(0).toUpperCase() + m.slice(1);
  }
  return null;
}
