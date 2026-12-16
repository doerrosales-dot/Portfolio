import { readFile } from "node:fs/promises";
import path from "node:path";
import { sql } from "./db";
import {
  fileGetPortfolio,
  usesFileStore,
} from "./file-store";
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

type ExperienceRow = Omit<Experience, "bullets"> & { bullets: unknown };
type ProjectRow = Omit<Project, "tags"> & { tags: unknown };

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  if (typeof value === "string") {
    try {
      return asStringArray(JSON.parse(value) as unknown);
    } catch {
      return [];
    }
  }
  return [];
}

async function ensureSeeded() {
  const existing = await sql<{ count: string | number }>(
    "select count(*)::int as count from profile",
  );
  const count = Number(existing[0]?.count ?? 0);
  if (count > 0) return;

  const { createSeedPortfolio } = await import("./seed-data");
  const seed = createSeedPortfolio();

  await sql(
    `insert into profile (id, full_name, headline, location, phone, email, summary)
     values (1, $1, $2, $3, $4, $5, $6)`,
    [
      seed.profile.full_name,
      seed.profile.headline,
      seed.profile.location,
      seed.profile.phone,
      seed.profile.email,
      seed.profile.summary,
    ],
  );

  for (const skill of seed.skills) {
    await sql(
      "insert into skills (label, category, sort_order) values ($1, $2, $3)",
      [skill.label, skill.category, skill.sort_order],
    );
  }

  for (const item of seed.experiences) {
    await sql(
      `insert into experiences (title, organization, period, category, bullets, sort_order)
       values ($1, $2, $3, $4, $5::jsonb, $6)`,
      [
        item.title,
        item.organization,
        item.period,
        item.category,
        JSON.stringify(item.bullets),
        item.sort_order,
      ],
    );
  }

  for (const item of seed.education) {
    await sql(
      "insert into education (school, detail, sort_order) values ($1, $2, $3)",
      [item.school, item.detail, item.sort_order],
    );
  }

  for (const item of seed.projects) {
    await sql(
      `insert into projects (title, description, url, tags, sort_order)
       values ($1, $2, $3, $4::jsonb, $5)`,
      [
        item.title,
        item.description,
        item.url,
        JSON.stringify(item.tags),
        item.sort_order,
      ],
    );
  }

  try {
    const resumePath = path.join(
      process.cwd(),
      "public/documents/Donald-Ernst-Rosales-Resume.pdf",
    );
    const data = await readFile(resumePath);
    await sql(
      `insert into documents (title, filename, mime_type, size_bytes, data)
       values ($1, $2, $3, $4, $5)`,
      [
        "Resume",
        "Donald-Ernst-Rosales-Resume.pdf",
        "application/pdf",
        data.byteLength,
        data,
      ],
    );
  } catch {
    // optional
  }
}

async function getPortfolioFromDb(
  canEdit: boolean,
): Promise<PortfolioPayload> {
  await ensureSeeded();

  const [profile] = await sql<Profile>("select * from profile where id = 1");
  const skills = await sql<Skill>(
    "select id, label, category, sort_order from skills order by sort_order, id",
  );
  const experienceRows = await sql<ExperienceRow>(
    "select id, title, organization, period, category, bullets, sort_order from experiences order by sort_order, id",
  );
  const education = await sql<Education>(
    "select id, school, detail, sort_order from education order by sort_order, id",
  );
  const projectRows = await sql<ProjectRow>(
    "select id, title, description, url, tags, sort_order from projects order by sort_order, id",
  );
  const documents = await sql<DocumentMeta>(
    `select id, title, filename, mime_type, size_bytes, created_at::text as created_at
     from documents order by created_at desc, id desc`,
  );
  const images = await sql<ImageMeta>(
    `select id, title, filename, mime_type, size_bytes, created_at::text as created_at
     from images order by created_at desc, id desc`,
  );

  return {
    profile,
    skills,
    experiences: experienceRows.map((row) => ({
      ...row,
      bullets: asStringArray(row.bullets),
    })),
    education,
    projects: projectRows.map((row) => ({
      ...row,
      tags: asStringArray(row.tags),
    })),
    documents,
    images,
    canEdit,
  };
}

export async function getPortfolio(
  canEdit: boolean,
): Promise<PortfolioPayload> {
  if (usesFileStore()) {
    return fileGetPortfolio(canEdit);
  }
  return getPortfolioFromDb(canEdit);
}
