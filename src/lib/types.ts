export type Profile = {
  id: number;
  full_name: string;
  headline: string;
  location: string;
  phone: string;
  email: string;
  summary: string;
  hero_image_id: number | null;
};

export type Skill = {
  id: number;
  label: string;
  category: string;
  sort_order: number;
};

export type Experience = {
  id: number;
  title: string;
  organization: string;
  period: string;
  category: string;
  bullets: string[];
  sort_order: number;
};

export type Education = {
  id: number;
  school: string;
  detail: string;
  sort_order: number;
};

export type Project = {
  id: number;
  title: string;
  description: string;
  url: string;
  tags: string[];
  sort_order: number;
};

export type DocumentMeta = {
  id: number;
  title: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export type ImageMeta = {
  id: number;
  title: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export type PortfolioPayload = {
  profile: Profile;
  skills: Skill[];
  experiences: Experience[];
  education: Education[];
  projects: Project[];
  documents: DocumentMeta[];
  images: ImageMeta[];
  canEdit: boolean;
};
