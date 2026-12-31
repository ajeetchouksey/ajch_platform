import data from './maintainer.json';

export interface MaintainerProfile {
  name: string;
  title: string;
  tagline: string;
  avatar: string;
  company?: string;
  location: string;
  bio: string;
  links: { label: string; url: string; icon: string }[];
  stats: { label: string; value: string; icon: string }[];
  certifications: { title: string; issuer: string; year: string }[];
  techStack: { category: string; items: string[] }[];
  focusAreas: string[];
  featuredProjects: { name: string; description: string; url: string; tech: string[] }[];
}

/** The JSON file is the one place for these facts; the build scripts read it too. */
export const maintainer: MaintainerProfile = data;
