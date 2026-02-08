// lib/about.ts
import { db } from "./firebase";
import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { AboutData } from "@/types/about";

const ABOUT_COLLECTION = "about";

export const getAboutData = async (): Promise<AboutData | null> => {
  try {
    const querySnapshot = await getDocs(collection(db, ABOUT_COLLECTION));
    if (querySnapshot.empty) return null;
    
    const aboutDoc = querySnapshot.docs[0];
    const data = aboutDoc.data();
    
    return {
      id: aboutDoc.id,
      ...data,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate()
    } as AboutData;
  } catch (error) {
    console.error("Error fetching about data:", error);
    return null;
  }
};

export const createAboutData = async (data: Omit<AboutData, "id" | "createdAt" | "updatedAt">): Promise<string> => {
  try {
    const docRef = doc(collection(db, ABOUT_COLLECTION));
    const aboutData: AboutData = {
      id: docRef.id,
      ...data,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await setDoc(docRef, aboutData);
    return docRef.id;
  } catch (error) {
    console.error("Error creating about data:", error);
    throw error;
  }
};

export const updateAboutData = async (id: string, data: Partial<AboutData>): Promise<void> => {
  try {
    const docRef = doc(db, ABOUT_COLLECTION, id);
    await updateDoc(docRef, {
      ...data,
      updatedAt: new Date()
    });
  } catch (error) {
    console.error("Error updating about data:", error);
    throw error;
  }
};

export const deleteAboutData = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, ABOUT_COLLECTION, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting about data:", error);
    throw error;
  }
};