// lib/firestore/blog.ts
import { db } from "./firebase";
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  orderBy,
  limit 
} from "firebase/firestore";
import { Blog } from "@/types/blog";

const BLOGS_COLLECTION = "blogs";

// Get all blogs
export const getAllBlogs = async (): Promise<Blog[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, BLOGS_COLLECTION));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Blog[];
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return [];
  }
};

// Get published blogs only
export const getPublishedBlogs = async (): Promise<Blog[]> => {
  try {
    const q = query(
      collection(db, BLOGS_COLLECTION),
      where("published", "==", true),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Blog[];
  } catch (error) {
    console.error("Error fetching published blogs:", error);
    return [];
  }
};

// Get single blog by ID
export const getBlogById = async (id: string): Promise<Blog | null> => {
  try {
    const docRef = doc(db, BLOGS_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data
      } as Blog;
    }
    return null;
  } catch (error) {
    console.error("Error fetching blog:", error);
    return null;
  }
};

// Get blog by slug
export const getBlogBySlug = async (slug: string): Promise<Blog | null> => {
  try {
    const q = query(
      collection(db, BLOGS_COLLECTION),
      where("slug", "==", slug),
      where("published", "==", true)
    );
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      } as Blog;
    }
    return null;
  } catch (error) {
    console.error("Error fetching blog by slug:", error);
    return null;
  }
};

// Add blog view count
export const incrementBlogViews = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, BLOGS_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const currentViews = docSnap.data().views || 0;
      await updateDoc(docRef, {
        views: currentViews + 1,
        updatedAt: new Date()
      });
    }
  } catch (error) {
    console.error("Error incrementing blog views:", error);
  }
};

// Add blog
export const addBlog = async (blog: Omit<Blog, "id">): Promise<string> => {
  try {
    const docRef = doc(collection(db, BLOGS_COLLECTION));
    const blogData: Blog = {
      id: docRef.id,
      ...blog,
      slug: blog.slug || blog.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      views: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await setDoc(docRef, blogData);
    return docRef.id;
  } catch (error) {
    console.error("Error adding blog:", error);
    throw error;
  }
};

// Update blog
export const updateBlog = async (id: string, blog: Partial<Blog>): Promise<void> => {
  try {
    const docRef = doc(db, BLOGS_COLLECTION, id);
    await updateDoc(docRef, {
      ...blog,
      updatedAt: new Date()
    });
  } catch (error) {
    console.error("Error updating blog:", error);
    throw error;
  }
};

// Delete blog
export const deleteBlog = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, BLOGS_COLLECTION, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting blog:", error);
    throw error;
  }
};