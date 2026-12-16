import { readFile } from "node:fs/promises";
import path from "node:path";
import { sql } from "./db";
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
      const parsed = JSON.parse(value) as unknown;
      return asStringArray(parsed);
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

  await sql(
    `insert into profile (id, full_name, headline, location, phone, email, summary)
     values (1, $1, $2, $3, $4, $5, $6)`,
    [
      "Donald Ernst J. Rosales",
      "QA Specialist · IT Support · Technical Writer",
      "Bacolod City, Philippines",
      "0921-877-5158",
      "doer.rosales@gmail.com",
      "Results-oriented IT professional and 4th-year BS Information Technology student with progressive experience in quality assurance, IT support, team leadership, and technical documentation. Skilled in website and e-commerce testing, bug reporting, test automation, system flowcharting, and user manual creation. Open to opportunities as a QA Engineer, Non-Voice Customer Service Representative, or Content Writer.",
    ],
  );

  const skills = [
    "Quality Assurance & Website Testing (UI/UX and functionality)",
    "Test Automation (Vitest, Selenium, Playwright)",
    "Minor Programming and Network Application",
    "IT Maintenance & Technical Support",
    "Computer Troubleshooting (hardware & software)",
    "Content Writing (Technical)",
    "Customer Assistance / Support (Email & Chat)",
    "Strong written English communication",
    "Adaptable and dependable",
  ];
  for (const [index, label] of skills.entries()) {
    await sql("insert into skills (label, sort_order) values ($1, $2)", [
      label,
      index,
    ]);
  }

  const experiences: Array<{
    title: string;
    organization: string;
    period: string;
    bullets: string[];
  }> = [
    {
      title: "Quality Assurance Specialist – Website UI, Features, and Functionality",
      organization: "G.O. Green Ent. Inc.",
      period: "2025 – Present",
      bullets: [
        "Perform quality assurance testing on website user interface and general functions.",
        "Identify and report bugs/issues to ensure a smooth user experience.",
        "Collaborate with the IT team to maintain website quality standards.",
        "Test e-commerce sites with focus on login and checkout issues.",
        "Use Trello for reporting and recordkeeping.",
        "Build test automation scripts for edge cases and happy paths (Vitest, Cursor, Selenium, and Playwright).",
        "Run end-to-end testing for issues that may not be accounted for.",
        "Create site user manuals and document business logic.",
        "Produce systems flowcharts for major website functions.",
      ],
    },
    {
      title: "I.T. Maintenance Specialist",
      organization: "G.O. Green Ent. Inc.",
      period: "2023 – 2025",
      bullets: [
        "Handled IT maintenance tasks and technical support within the company.",
        "Supported day-to-day technology needs of the organization.",
        "Performed hands-on repair and troubleshooting.",
        "Completed software installation and hardware upgrades.",
      ],
    },
    {
      title: "Team Leader – Product Development Department",
      organization: "G.O. Green Ent. Inc.",
      period: "2018 – 2023",
      bullets: [
        "Led team members in the Product Development Department.",
        "Coordinated tasks and ensured timely delivery of content and product-related outputs.",
        "Planned meetings that developed core skills and addressed current team issues.",
      ],
    },
    {
      title: "Content Writer – Product Development Department",
      organization: "G.O. Green Ent. Inc.",
      period: "2017 – 2018",
      bullets: [
        "Created product-related content for the company.",
        "Contributed to product development initiatives through clear and accurate written materials.",
      ],
    },
    {
      title: "Customer Assistance Personnel (OJT)",
      organization: "Smart Communications, Bacolod City",
      period: "2016 – 2017",
      bullets: [
        "Assisted customers with inquiries and service-related concerns.",
        "Gained practical experience in customer support operations.",
      ],
    },
    {
      title: "Freelance Computer Technician",
      organization: "Home-based / By referral",
      period: "Ongoing",
      bullets: [
        "Provided computer troubleshooting and technical support services to individual clients.",
      ],
    },
  ];

  for (const [index, item] of experiences.entries()) {
    await sql(
      `insert into experiences (title, organization, period, bullets, sort_order)
       values ($1, $2, $3, $4::jsonb, $5)`,
      [
        item.title,
        item.organization,
        item.period,
        JSON.stringify(item.bullets),
        index,
      ],
    );
  }

  const education = [
    {
      school: "University of St. La Salle, Bacolod City",
      detail: "Bachelor of Science in Information Technology · 4th-year undergraduate",
    },
    {
      school: "Mansilingan Agro-Industrial High School",
      detail: "Secondary Education",
    },
    {
      school: "A. L. Jayme Elementary School",
      detail: "Elementary Education",
    },
  ];
  for (const [index, item] of education.entries()) {
    await sql(
      "insert into education (school, detail, sort_order) values ($1, $2, $3)",
      [item.school, item.detail, index],
    );
  }

  const projects = [
    {
      title: "QA Dashboard",
      description:
        "A shared QA workspace for reviewing active bugs and bugfix cards. Built to support structured defect tracking, desk collaboration, and clearer handoff between testing and fixes.",
      url: "https://qa-dashboard-h6rp.onrender.com/login",
      tags: ["QA", "Bug Tracking", "Web App"],
    },
    {
      title: "Gassy Watch Repair",
      description:
        "A polished service website for mechanical watch repair — full service, crystal and case work, and diagnostics — demonstrating clear UX, conversion-focused layout, and professional presentation.",
      url: "https://gassy-watch.onrender.com/",
      tags: ["Web Design", "Business Site", "UX"],
    },
  ];
  for (const [index, item] of projects.entries()) {
    await sql(
      `insert into projects (title, description, url, tags, sort_order)
       values ($1, $2, $3, $4::jsonb, $5)`,
      [
        item.title,
        item.description,
        item.url,
        JSON.stringify(item.tags),
        index,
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
    // Seed without binary resume if the file is unavailable during build.
  }
}

export async function getPortfolio(canEdit: boolean): Promise<PortfolioPayload> {
  await ensureSeeded();

  const [profile] = await sql<Profile>("select * from profile where id = 1");
  const skills = await sql<Skill>(
    "select id, label, sort_order from skills order by sort_order, id",
  );
  const experienceRows = await sql<ExperienceRow>(
    "select id, title, organization, period, bullets, sort_order from experiences order by sort_order, id",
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
