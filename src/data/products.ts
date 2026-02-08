import { Product, Category } from "@/types/product";
import watchImg from "@/assets/products/watch.jpg";
import walletImg from "@/assets/products/wallet.jpg";
import sunglassesImg from "@/assets/products/sunglasses.jpg";
import bagImg from "@/assets/products/bag.jpg";

/**
 * Preloaded products (some are dummy).
 * The `isDummy` flag marks items that should be hidden in production.
 */
export const products: Product[] = [
  {
    id: "1",
    name: "Onyx Chronograph",
    description: "Elegant timepiece with gold accents and premium leather strap. Swiss movement with 50m water resistance.",
    price: 2499,
    salePrice: 1999,
    images: [watchImg],
    category: "watches",
    stock: 15,
    featured: true,
    rating: 4.9,
    isDummy: true, // dummy productsss  
  },
  {
    id: "2",
    name: "Executive Wallet",
    description: "Handcrafted Italian leather bifold wallet with gold-stitched edges. RFID protection included.",
    price: 349,
    images: [walletImg],
    category: "accessories",
    stock: 32,
    featured: true,
    rating: 4.8,
    isDummy: true, // dummy product
  },
  {
    id: "3",
    name: "Aviator Elite",
    description: "Premium titanium frame sunglasses with polarized lenses and 24K gold-plated accents.",
    price: 599,
    salePrice: 499,
    images: [sunglassesImg],
    category: "eyewear",
    stock: 24,
    featured: true,
    rating: 4.7,
    isDummy: true, // dummy product
  },
  {
    id: "4",
    name: "Heritage Messenger",
    description: "Full-grain leather messenger bag with brass hardware. Fits up to 15\" laptop with multiple compartments.",
    price: 899,
    images: [bagImg],
    category: "bags",
    stock: 18,
    featured: true,
    rating: 4.9,
    isDummy: true, // dummy product
  },
  // Example admin-added product (real)
  {
    id: "5",
    name: "Classic Timekeeper",
    description: "Minimalist automatic watch with sapphire crystal and exhibition caseback.",
    price: 1899,
    images: [watchImg],
    category: "watches",
    stock: 8,
    rating: 4.6,
    // no isDummy = will show
  },
  {
    id: "6",
    name: "Card Holder Slim",
    description: "Sleek leather card holder for the modern professional. Holds up to 8 cards.",
    price: 149,
    images: [walletImg],
    category: "accessories",
    stock: 45,
    rating: 4.5,
    // no isDummy = will show
  },
];

/**
 * Preloaded categories
 * Dummy categories will be hidden automatically in frontend.
 */
export const categories: Category[] = [
  {
    id: "watches",
    name: "Watches",
    description: "Luxury timepieces crafted with precision",
    image: watchImg,
    isDummy: true,
  },
  {
    id: "accessories",
    name: "Accessories",
    description: "Premium leather goods and essentials",
    image: walletImg,
    isDummy: true,
  },
  {
    id: "eyewear",
    name: "Eyewear",
    description: "Designer sunglasses and optical frames",
    image: sunglassesImg,
    isDummy: true,
  },
  {
    id: "bags",
    name: "Bags",
    description: "Handcrafted bags for every occasion",
    image: bagImg,
    isDummy: true,
  },
  // Example admin-added category
  {
    id: "new-arrivals",
    name: "New Arrivals",
    description: "Latest products added by admin",
    image: bagImg,
    // no isDummy = will show
  },
];

/**
 * Utility functions to get only real (non-dummy) products/categories
 */
export const getRealProducts = () => products.filter(p => !p.isDummy);
export const getRealCategories = () => categories.filter(c => !c.isDummy);
