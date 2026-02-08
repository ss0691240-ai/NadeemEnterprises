// types/blog.ts
export interface Blog {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  author: string;
  tags: string[];
  slug?: string;
  published: boolean;
  createdAt: any; // Firestore Timestamp or Date
  updatedAt: any;
  views?: number;
  readTime?: string;
}