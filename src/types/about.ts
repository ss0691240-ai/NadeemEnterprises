// types/about.ts
export interface AboutData {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  mainImage: string;
  missionTitle: string;
  missionDescription: string;
  missionPoints: string[];
  featuredStats: Array<{
    icon: string;
    value: string;
    label: string;
  }>;
  coreValues: Array<{
    icon: string;
    title: string;
    description: string;
  }>;
  teamMembers: Array<{
    name: string;
    role: string;
    image: string;
    bio: string;
  }>;
  ctaTitle: string;
  ctaDescription: string;
  isActive: boolean;
  updatedAt: Date;
  createdAt: Date;
}