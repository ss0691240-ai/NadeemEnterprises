import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  Timestamp,
  onSnapshot
} from "firebase/firestore";
import { db } from "./firebase";
import { Product, Category, CartItem } from "@/types/product";

// Products
export const productsCollection = collection(db, "products");

export const getProducts = async (): Promise<Product[]> => {
  const snapshot = await getDocs(productsCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
};

export const getProduct = async (id: string): Promise<Product | null> => {
  const docRef = doc(db, "products", id);
  const snapshot = await getDoc(docRef);
  if (snapshot.exists()) {
    return { id: snapshot.id, ...snapshot.data() } as Product;
  }
  return null;
};

export const addProduct = async (product: Omit<Product, "id">) => {
  return await addDoc(productsCollection, {
    ...product,
    createdAt: Timestamp.now()
  });
};

export const updateProduct = async (id: string, product: Partial<Product>) => {
  const docRef = doc(db, "products", id);
  return await updateDoc(docRef, { ...product, updatedAt: Timestamp.now() });
};

export const deleteProduct = async (id: string) => {
  const docRef = doc(db, "products", id);
  return await deleteDoc(docRef);
};

// Categories
export const categoriesCollection = collection(db, "categories");

export const getCategories = async (): Promise<Category[]> => {
  const snapshot = await getDocs(categoriesCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
};

export const addCategory = async (category: Omit<Category, "id">) => {
  return await addDoc(categoriesCollection, category);
};

export const updateCategory = async (id: string, category: Partial<Category>) => {
  const docRef = doc(db, "categories", id);
  return await updateDoc(docRef, category);
};

export const deleteCategory = async (id: string) => {
  const docRef = doc(db, "categories", id);
  return await deleteDoc(docRef);
};

// Orders
export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  items: CartItem[];
  totalPrice: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  shippingAddress: {
    name: string;
    address: string;
    city: string;
    phone: string;
  };
  createdAt: Timestamp;
}

export const ordersCollection = collection(db, "orders");

export const getOrders = async (): Promise<Order[]> => {
  const q = query(ordersCollection, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
};

export const getUserOrders = async (userId: string): Promise<Order[]> => {
  const q = query(ordersCollection, where("userId", "==", userId), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
};

export const addOrder = async (order: Omit<Order, "id">) => {
  return await addDoc(ordersCollection, order);
};

export const updateOrderStatus = async (id: string, status: Order["status"]) => {
  const docRef = doc(db, "orders", id);
  return await updateDoc(docRef, { status });
};

// Banners
export interface Banner {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  link: string;
  order: number;
  active: boolean;
}

export const bannersCollection = collection(db, "banners");

export const getBanners = async (): Promise<Banner[]> => {
  const q = query(bannersCollection, where("active", "==", true), orderBy("order"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Banner));
};

export const getAllBanners = async (): Promise<Banner[]> => {
  const snapshot = await getDocs(bannersCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Banner));
};

export const addBanner = async (banner: Omit<Banner, "id">) => {
  return await addDoc(bannersCollection, banner);
};

export const updateBanner = async (id: string, banner: Partial<Banner>) => {
  const docRef = doc(db, "banners", id);
  return await updateDoc(docRef, banner);
};

export const deleteBanner = async (id: string) => {
  const docRef = doc(db, "banners", id);
  return await deleteDoc(docRef);
};

// Coupons
export interface Coupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minPurchase: number;
  expiryDate: Timestamp;
  active: boolean;
  usageLimit: number;
  usedCount: number;
}

export const couponsCollection = collection(db, "coupons");

export const getCoupons = async (): Promise<Coupon[]> => {
  const snapshot = await getDocs(couponsCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Coupon));
};

export const validateCoupon = async (code: string): Promise<Coupon | null> => {
  const q = query(couponsCollection, where("code", "==", code), where("active", "==", true));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const coupon = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Coupon;
  if (coupon.expiryDate.toDate() < new Date()) return null;
  if (coupon.usedCount >= coupon.usageLimit) return null;
  return coupon;
};

export const addCoupon = async (coupon: Omit<Coupon, "id">) => {
  return await addDoc(couponsCollection, coupon);
};

export const updateCoupon = async (id: string, coupon: Partial<Coupon>) => {
  const docRef = doc(db, "coupons", id);
  return await updateDoc(docRef, coupon);
};

export const deleteCoupon = async (id: string) => {
  const docRef = doc(db, "coupons", id);
  return await deleteDoc(docRef);
};

// Blogs
export interface Blog {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  imageUrl: string;
  tags: string[];
  author: string;
  published: boolean;
  createdAt: Timestamp;
}

export const blogsCollection = collection(db, "blogs");

export const getBlogs = async (): Promise<Blog[]> => {
  const q = query(blogsCollection, where("published", "==", true), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Blog));
};

export const getAllBlogs = async (): Promise<Blog[]> => {
  const snapshot = await getDocs(blogsCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Blog));
};

export const getBlog = async (id: string): Promise<Blog | null> => {
  const docRef = doc(db, "blogs", id);
  const snapshot = await getDoc(docRef);
  if (snapshot.exists()) {
    return { id: snapshot.id, ...snapshot.data() } as Blog;
  }
  return null;
};

export const addBlog = async (blog: Omit<Blog, "id">) => {
  return await addDoc(blogsCollection, blog);
};

export const updateBlog = async (id: string, blog: Partial<Blog>) => {
  const docRef = doc(db, "blogs", id);
  return await updateDoc(docRef, blog);
};

export const deleteBlog = async (id: string) => {
  const docRef = doc(db, "blogs", id);
  return await deleteDoc(docRef);
};

// Users management for admin
export interface AppUser {
  id: string;
  email: string;
  name: string;
  role: "user" | "admin";
  blocked: boolean;
  createdAt: Timestamp;
}

export const usersCollection = collection(db, "users");

export const getUsers = async (): Promise<AppUser[]> => {
  const snapshot = await getDocs(usersCollection);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppUser));
};

export const updateUserRole = async (id: string, role: "user" | "admin") => {
  const docRef = doc(db, "users", id);
  return await updateDoc(docRef, { role });
};

export const toggleUserBlock = async (id: string, blocked: boolean) => {
  const docRef = doc(db, "users", id);
  return await updateDoc(docRef, { blocked });
};
