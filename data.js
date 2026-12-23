/* =========================================================
   Velvet & Crumb — Shared Data & localStorage Layer
   Used by both index.html and admin.html
   ========================================================= */

const STORAGE_KEYS = {
  CAKES: "velvet_crumb_cakes",
  BLOGS: "velvet_crumb_blogs",
  ORDERS: "velvet_crumb_orders",
  CART: "velvet_crumb_cart",
};

const DEFAULT_IMAGES = [
  { label: "Chocolate Truffle", path: "images/chocolate-truffle.webp" },
  { label: "Red Velvet", path: "images/red-velvet.webp" },
  { label: "Rose & Pistachio", path: "images/rose-pistachio.webp" },
  { label: "Salted Caramel Biscoff", path: "images/caramel-biscoff.webp" },
  { label: "Vanilla Berry (Hero)", path: "images/hero-cake.webp" },
  { label: "Floral Wedding Cake", path: "images/wedding-cake.webp" },
];

const DEFAULT_CAKES = [
  {
    id: "belgian-truffle",
    name: "Belgian Dark Chocolate Truffle",
    categoryLabel: "Signature Chocolate",
    categories: ["birthday", "chocolate", "eggless"],
    description:
      "Rich dark cocoa sponge soaked in espresso syrup, layered with silky 70% Belgian chocolate ganache and curls.",
    image: "images/chocolate-truffle.webp",
    featured: true,
    eggless: true,
    prices: {
      "0.5 kg": 699,
      "1 kg": 1299,
      "2 kg": 2449,
    },
  },
  {
    id: "red-velvet",
    name: "Classic Red Velvet",
    categoryLabel: "Birthday Favorite",
    categories: ["birthday", "wedding"],
    description:
      "Velvety crimson sponge finished with whipped Madagascar vanilla cream cheese frosting and fresh raspberries.",
    image: "images/red-velvet.webp",
    featured: true,
    eggless: false,
    prices: {
      "0.5 kg": 749,
      "1 kg": 1399,
      "2 kg": 2599,
    },
  },
  {
    id: "rose-pistachio",
    name: "Rose & Pistachio",
    categoryLabel: "Eggless Artisan",
    categories: ["eggless", "birthday", "wedding"],
    description:
      "Delicate rosewater-infused sponge layered with cardamom cream, roasted Iranian pistachios, and dried rose petals.",
    image: "images/rose-pistachio.webp",
    featured: false,
    eggless: true,
    prices: {
      "0.5 kg": 799,
      "1 kg": 1499,
      "2 kg": 2799,
    },
  },
  {
    id: "caramel-biscoff",
    name: "Salted Caramel Biscoff",
    categoryLabel: "Bestseller",
    categories: ["birthday", "eggless", "chocolate"],
    description:
      "Caramelized sponge paired with Lotus Biscoff buttercream, house-made sea salt caramel drip, and biscuit crumble.",
    image: "images/caramel-biscoff.webp",
    featured: true,
    eggless: true,
    prices: {
      "0.5 kg": 799,
      "1 kg": 1449,
      "2 kg": 2699,
    },
  },
  {
    id: "vanilla-berry",
    name: "Vanilla Bean & Fresh Berry",
    categoryLabel: "Seasonal Classic",
    categories: ["birthday", "wedding", "eggless"],
    description:
      "Light vanilla bean buttercream cake crowned with seasonal figs, raspberries, and delicate edible garden blooms.",
    image: "images/hero-cake.webp",
    featured: false,
    eggless: true,
    prices: {
      "0.5 kg": 679,
      "1 kg": 1249,
      "2 kg": 2349,
    },
  },
  {
    id: "floral-wedding",
    name: "Ivory Floral Tiered Cake",
    categoryLabel: "Wedding Collection",
    categories: ["wedding"],
    description:
      "Bespoke multi-tier celebration cake finished in textured ivory buttercream, 24k edible gold leaf, and blush roses.",
    image: "images/wedding-cake.webp",
    featured: true,
    eggless: true,
    prices: {
      "2 kg": 3499,
      "3 kg": 4999,
      "5 kg": 7999,
    },
  },
];

const DEFAULT_BLOGS = [
  {
    id: "wedding-cake-guide",
    title: "How to Choose the Perfect Wedding Cake Flavor",
    category: "Wedding Guide",
    author: "Chef Meera Kapoor",
    date: "2026-12-12",
    readTime: "4 min read",
    image: "images/wedding-cake.webp",
    excerpt:
      "From pairing seasonal berries with vanilla bean to balancing rich dark chocolate tiers, here is our baker's guide to unforgettable wedding cakes.",
    content: `Choosing your wedding cake is one of the sweetest parts of planning your celebration. With so many flavors, fillings, and finishes to consider, the best approach is to start with the mood and season of your event.\n\n1. Match the Season\nLight citrus, fresh berry compotes, and floral notes like rose & pistachio shine during spring and summer receptions. For cozy autumn or winter weddings, guests love deeper flavors such as Belgian dark chocolate truffle or salted caramel Biscoff.\n\n2. Mix Flavors Across Tiers\nYou don't have to commit to just one flavor! Many couples pair a crowd-pleasing vanilla bean bottom tier with a rich chocolate or classic red velvet top tier so every guest finds a slice they adore.\n\n3. Think About Sweetness\nOur artisan buttercreams are intentionally less sweet than traditional fondant icings, allowing real cocoa, cultured butter, and roasted nuts to take center stage.\n\nReady to plan your dream cake? Use our Custom Order form or message us on WhatsApp to book a tasting box!`,
  },
  {
    id: "eggless-sponge-secrets",
    title: "The Secret Behind Our Moist 100% Eggless Sponges",
    category: "Baking Craft",
    author: "Chef Aarav Nair",
    date: "2026-12-04",
    readTime: "3 min read",
    image: "images/rose-pistachio.webp",
    excerpt:
      "Great eggless cakes should never feel dense or dry. Discover the ingredients and techniques we use every morning for cloud-soft crumbs.",
    content: `At Velvet & Crumb, more than half of our celebration orders are 100% eggless—and we refuse to compromise on texture or flavor.\n\nInstead of simply removing eggs from a standard recipe, we formulate each eggless sponge from the ground up:\n\n• Fresh Buttermilk & Curd: Natural acidity activates baking soda cleanly, creating a tender, airy crumb.\n• Cold-Pressed Oils & Cultured Butter: Combining both gives you the unbeatable aroma of pure butter with lasting moisture even after refrigeration.\n• Simple Syrup Soaks: Before layering, each sponge is lightly brushed with flavor-matched infusions like cardamom rosewater or espresso.\n\nThe result? Guests are often surprised to learn their slice is completely eggless.`,
  },
  {
    id: "birthday-cake-trends",
    title: "5 Cake Decorating Trends for Modern Birthdays",
    category: "Inspiration",
    author: "Studio Velvet & Crumb",
    date: "2026-11-26",
    readTime: "5 min read",
    image: "images/caramel-biscoff.webp",
    excerpt:
      "Minimalist textured buttercream, fresh figs, subtle gold leaf, and warm neutral palettes are replacing heavy fondant this year.",
    content: `Modern birthday cakes are embracing elegance, texture, and natural ingredients. Here are five design styles our customers are loving right now:\n\n1. Soft Palette-Knife Textures\nHand-swirled ivory and blush buttercream creates an effortless, painterly finish that looks stunning in candlelight.\n\n2. Fresh Fruits & Edible Blooms\nWhole figs, tart raspberries, and delicate organic petals bring natural color without artificial dyes.\n\n3. Subtle 24k Gold Leaf\nA single delicate touch of edible gold leaf elevates even the simplest minimalist cake.\n\n4. Caramel & Ganache Drips\nA glossy drip paired with crushed Biscoff or dark chocolate curls adds irresistible texture and drama.\n\n5. Short & Sweet Inscriptions\nInstead of crowded piping, clean handwritten messages in warm espresso tones keep the look timeless.`,
  },
];

const DEFAULT_ORDERS = [
  {
    id: "ORD-1001",
    type: "Custom Cake",
    customer: "Ananya Mehta",
    phone: "+91 98111 22334",
    summary: "Rose & Pistachio · 1 kg · Eggless · Birthday",
    deliveryDate: "2026-12-26",
    amount: null,
    status: "Confirmed",
    createdAt: "2026-12-22T14:20:00Z",
    notes: "Message: Happy Birthday Mom! Pale pink floral theme.",
  },
  {
    id: "ORD-1002",
    type: "Cart Order",
    customer: "Siddharth Verma",
    phone: "Via WhatsApp",
    summary: "Salted Caramel Biscoff (1 kg) × 1",
    deliveryDate: "2026-12-24",
    amount: 1449,
    status: "Baking",
    createdAt: "2026-12-23T09:15:00Z",
    notes: "Delivery by 6 PM.",
  },
];

// Generic safe JSON helpers
function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function migrateImagePath(path) {
  const knownImages = {
    "images/chocolate-truffle.jpg": "images/chocolate-truffle.webp",
    "images/red-velvet.jpg": "images/red-velvet.webp",
    "images/rose-pistachio.jpg": "images/rose-pistachio.webp",
    "images/caramel-biscoff.jpg": "images/caramel-biscoff.webp",
    "images/hero-cake.jpg": "images/hero-cake.webp",
    "images/wedding-cake.jpg": "images/wedding-cake.webp",
  };
  return knownImages[path] || path;
}

function isCakeRecord(cake) {
  return (
    cake &&
    typeof cake === "object" &&
    typeof cake.id === "string" &&
    typeof cake.name === "string" &&
    cake.prices &&
    typeof cake.prices === "object" &&
    !Array.isArray(cake.prices)
  );
}

function isBlogRecord(post) {
  return (
    post &&
    typeof post === "object" &&
    typeof post.id === "string" &&
    typeof post.title === "string"
  );
}

function isOrderRecord(order) {
  return (
    order &&
    typeof order === "object" &&
    typeof order.id === "string" &&
    typeof order.customer === "string"
  );
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return cloneData(fallback);
    const parsed = JSON.parse(raw);
    return Array.isArray(fallback) && !Array.isArray(parsed)
      ? cloneData(fallback)
      : parsed;
  } catch {
    return cloneData(fallback);
  }

}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// Public Data API
function getCakes() {
  const stored = readStorage(STORAGE_KEYS.CAKES, DEFAULT_CAKES);
  if (!Array.isArray(stored)) return cloneData(DEFAULT_CAKES);

  const valid = stored.filter(isCakeRecord);
  if (stored.length > 0 && valid.length === 0) return cloneData(DEFAULT_CAKES);

  return valid.map((cake) => ({
    ...cake,
    image: migrateImagePath(cake.image),
  }));
}

function saveCakes(cakes) {
  return writeStorage(STORAGE_KEYS.CAKES, cakes);
}

function getBlogs() {
  const stored = readStorage(STORAGE_KEYS.BLOGS, DEFAULT_BLOGS);
  if (!Array.isArray(stored)) return cloneData(DEFAULT_BLOGS);

  const valid = stored.filter(isBlogRecord);
  if (stored.length > 0 && valid.length === 0) return cloneData(DEFAULT_BLOGS);

  return valid.map((post) => ({
    ...post,
    image: migrateImagePath(post.image),
  }));
}

function saveBlogs(blogs) {
  return writeStorage(STORAGE_KEYS.BLOGS, blogs);
}

function getOrders() {
  const stored = readStorage(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
  if (!Array.isArray(stored)) return cloneData(DEFAULT_ORDERS);

  const valid = stored.filter(isOrderRecord);
  if (stored.length > 0 && valid.length === 0) return cloneData(DEFAULT_ORDERS);
  return valid;
}

function saveOrders(orders) {
  return writeStorage(STORAGE_KEYS.ORDERS, orders);
}

function addOrderRecord(order) {
  const orders = getOrders();
  const highestId = orders.reduce((highest, item) => {
    const match = String(item.id || "").match(/^ORD-(\d+)$/);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 1000);
  const nextId = `ORD-${highestId + 1}`;
  const newOrder = {
    id: nextId,
    status: "Pending",
    createdAt: new Date().toISOString(),
    ...order,
  };
  orders.unshift(newOrder);
  if (!saveOrders(orders)) return null;
  return newOrder;
}

function resetAllDemoData() {
  const cakesSaved = saveCakes(cloneData(DEFAULT_CAKES));
  const blogsSaved = saveBlogs(cloneData(DEFAULT_BLOGS));
  const ordersSaved = saveOrders(cloneData(DEFAULT_ORDERS));
  return cakesSaved && blogsSaved && ordersSaved;
}

function formatINR(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function formatDisplayDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

document.addEventListener(
  "error",
  (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    if (image.dataset.fallbackApplied === "true") {
      image.hidden = true;
      return;
    }

    image.dataset.fallbackApplied = "true";
    image.src = DEFAULT_IMAGES[4].path;
  },
  true
);
