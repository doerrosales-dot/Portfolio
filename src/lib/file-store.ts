import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createSeedPortfolio } from "./seed-data";
import type {
  DocumentMeta,
  Education,
  Experience,
  ImageMeta,
  PortfolioPayload,
  Profile,
  Project,
  Skill,
} from "./types";

export type StoredDocument = DocumentMeta & { data: string };
export type StoredImage = ImageMeta & { data: string };

export type FileStoreData = {
  profile: Profile;
  skills: Skill[];
  experiences: Experience[];
  education: Education[];
  projects: Project[];
  documents: StoredDocument[];
  images: StoredImage[];
  nextIds: {
    skill: number;
    experience: number;
    education: number;
    project: number;
    document: number;
    image: number;
  };
};

const cache = globalThis as unknown as {
  portfolioFileStore?: Promise<FileStoreData>;
};

function storePath() {
  if (process.env.PORTFOLIO_DATA_FILE?.trim()) {
    return process.env.PORTFOLIO_DATA_FILE.trim();
  }
  if (process.env.RENDER || process.env.NODE_ENV === "production") {
    return path.join("/tmp", "portfolio-data.json");
  }
  return path.join(process.cwd(), ".data", "portfolio.json");
}

async function fromSeed(): Promise<FileStoreData> {
  const seed = createSeedPortfolio();
  const documents: StoredDocument[] = [];
  try {
    const resumePath = path.join(
      process.cwd(),
      "public/documents/Donald-Ernst-Rosales-Resume.pdf",
    );
    const data = await readFile(/*turbopackIgnore: true*/ resumePath);
    documents.push({
      id: 1,
      title: "Resume",
      filename: "Donald-Ernst-Rosales-Resume.pdf",
      mime_type: "application/pdf",
      size_bytes: data.byteLength,
      created_at: new Date().toISOString(),
      data: data.toString("base64"),
    });
  } catch {
    // resume optional
  }

  return {
    ...seed,
    documents,
    images: [],
    nextIds: {
      skill: Math.max(0, ...seed.skills.map((s) => s.id)) + 1,
      experience: Math.max(0, ...seed.experiences.map((e) => e.id)) + 1,
      education: Math.max(0, ...seed.education.map((e) => e.id)) + 1,
      project: Math.max(0, ...seed.projects.map((p) => p.id)) + 1,
      document: documents.length + 1,
      image: 1,
    },
  };
}

async function readStore(): Promise<FileStoreData> {
  const file = storePath();
  try {
    const raw = await readFile(/*turbopackIgnore: true*/ file, "utf8");
    return JSON.parse(raw) as FileStoreData;
  } catch {
    const seeded = await fromSeed();
    await persist(seeded);
    return seeded;
  }
}

async function persist(data: FileStoreData) {
  const file = storePath();
  await mkdir(/*turbopackIgnore: true*/ path.dirname(file), { recursive: true });
  await writeFile(/*turbopackIgnore: true*/ file, JSON.stringify(data), "utf8");
}

async function withStore<T>(
  mutate: (data: FileStoreData) => T | Promise<T>,
): Promise<T> {
  cache.portfolioFileStore ??= readStore().catch((error: unknown) => {
    cache.portfolioFileStore = undefined;
    throw error;
  });
  const data = await cache.portfolioFileStore;
  const result = await mutate(data);
  await persist(data);
  return result;
}

export async function fileGetPortfolio(
  canEdit: boolean,
): Promise<PortfolioPayload> {
  return withStore((data) => ({
    profile: data.profile,
    skills: [...data.skills].sort((a, b) => a.sort_order - b.sort_order),
    experiences: [...data.experiences].sort(
      (a, b) => a.sort_order - b.sort_order,
    ),
    education: [...data.education].sort((a, b) => a.sort_order - b.sort_order),
    projects: [...data.projects].sort((a, b) => a.sort_order - b.sort_order),
    documents: data.documents.map(({ data: _data, ...meta }) => meta),
    images: data.images.map(({ data: _data, ...meta }) => meta),
    canEdit,
  }));
}

export async function fileUpdateProfile(
  patch: Partial<Profile> & { hero_image_id?: number | null },
) {
  return withStore((data) => {
    data.profile = {
      ...data.profile,
      ...Object.fromEntries(
        Object.entries(patch).filter(([, value]) => value !== undefined),
      ),
    } as Profile;
  });
}

export async function fileAddSkill(label: string, category = "General") {
  return withStore((data) => {
    const sort_order =
      data.skills.reduce((max, s) => Math.max(max, s.sort_order), -1) + 1;
    data.skills.push({
      id: data.nextIds.skill++,
      label,
      category,
      sort_order,
    });
  });
}

export async function fileDeleteSkill(id: number) {
  return withStore((data) => {
    data.skills = data.skills.filter((s) => s.id !== id);
  });
}

export async function fileAddExperience(input: {
  title: string;
  organization: string;
  period: string;
  category: string;
  bullets: string[];
}) {
  return withStore((data) => {
    const sort_order =
      data.experiences.reduce((max, e) => Math.max(max, e.sort_order), -1) + 1;
    data.experiences.push({
      id: data.nextIds.experience++,
      ...input,
      sort_order,
    });
  });
}

export async function fileUpdateExperience(
  id: number,
  patch: Partial<Omit<Experience, "id">>,
) {
  return withStore((data) => {
    const row = data.experiences.find((e) => e.id === id);
    if (!row) return;
    Object.assign(row, patch);
  });
}

export async function fileDeleteExperience(id: number) {
  return withStore((data) => {
    data.experiences = data.experiences.filter((e) => e.id !== id);
  });
}

export async function fileAddEducation(school: string, detail: string) {
  return withStore((data) => {
    const sort_order =
      data.education.reduce((max, e) => Math.max(max, e.sort_order), -1) + 1;
    data.education.push({
      id: data.nextIds.education++,
      school,
      detail,
      sort_order,
    });
  });
}

export async function fileDeleteEducation(id: number) {
  return withStore((data) => {
    data.education = data.education.filter((e) => e.id !== id);
  });
}

export async function fileAddProject(input: {
  title: string;
  description: string;
  url: string;
  tags: string[];
}) {
  return withStore((data) => {
    const sort_order =
      data.projects.reduce((max, p) => Math.max(max, p.sort_order), -1) + 1;
    data.projects.push({
      id: data.nextIds.project++,
      ...input,
      sort_order,
    });
  });
}

export async function fileUpdateProject(
  id: number,
  patch: Partial<Omit<Project, "id">>,
) {
  return withStore((data) => {
    const row = data.projects.find((p) => p.id === id);
    if (!row) return;
    Object.assign(row, patch);
  });
}

export async function fileDeleteProject(id: number) {
  return withStore((data) => {
    data.projects = data.projects.filter((p) => p.id !== id);
  });
}

export async function fileAddDocument(input: {
  title: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  data: Buffer;
}) {
  return withStore((data) => {
    data.documents.unshift({
      id: data.nextIds.document++,
      title: input.title,
      filename: input.filename,
      mime_type: input.mime_type,
      size_bytes: input.size_bytes,
      created_at: new Date().toISOString(),
      data: input.data.toString("base64"),
    });
  });
}

export async function fileDeleteDocument(id: number) {
  return withStore((data) => {
    data.documents = data.documents.filter((d) => d.id !== id);
  });
}

export async function fileGetDocument(id: number) {
  return withStore((data) => data.documents.find((d) => d.id === id) ?? null);
}

export async function fileAddImage(input: {
  title: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  data: Buffer;
  setAsHero?: boolean;
}) {
  return withStore((data) => {
    const id = data.nextIds.image++;
    data.images.unshift({
      id,
      title: input.title,
      filename: input.filename,
      mime_type: input.mime_type,
      size_bytes: input.size_bytes,
      created_at: new Date().toISOString(),
      data: input.data.toString("base64"),
    });
    if (input.setAsHero) data.profile.hero_image_id = id;
    return id;
  });
}

export async function fileDeleteImage(id: number) {
  return withStore((data) => {
    data.images = data.images.filter((i) => i.id !== id);
    if (data.profile.hero_image_id === id) data.profile.hero_image_id = null;
  });
}

export async function fileGetImage(id: number) {
  return withStore((data) => data.images.find((i) => i.id === id) ?? null);
}

export async function fileSetHeroImage(id: number) {
  return withStore((data) => {
    if (!data.images.some((i) => i.id === id)) return;
    data.profile.hero_image_id = id;
  });
}

export function usesFileStore() {
  return !(process.env.DATABASE_URL?.trim());
}
