"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Download,
  FileText,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EditPanel } from "@/components/portfolio/edit-panel";
import {
  EXPERIENCE_CATEGORY_ORDER,
  SKILL_CATEGORY_ORDER,
  groupByCategory,
} from "@/lib/categories";
import type { PortfolioPayload } from "@/lib/types";

function LoadingState() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-pulse rounded-full bg-primary/20" />
        <p className="font-heading text-xl text-ink">Loading portfolio…</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Preparing profile, projects, and documents.
        </p>
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="font-heading text-2xl text-ink">Unable to load portfolio</p>
        <p className="mt-3 text-sm text-muted-foreground">{message}</p>
        <Button className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      </div>
    </div>
  );
}

export function PortfolioPage() {
  const [data, setData] = useState<PortfolioPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/portfolio", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Could not load portfolio data.");
      }
      setData((await response.json()) as PortfolioPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  if (loading && !data) return <LoadingState />;
  if (error && !data) return <ErrorState message={error} onRetry={load} />;
  if (!data) return null;

  const { profile, skills, experiences, education, projects, documents, images, canEdit } =
    data;
  const heroSrc = profile.hero_image_id
    ? `/api/images/${profile.hero_image_id}`
    : null;

  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-ink/55 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="#top" className="font-heading text-sm tracking-wide text-white">
            D.E. Rosales
          </a>
          <nav className="hidden items-center gap-6 text-sm text-white/80 md:flex">
            <a href="#about" className="transition hover:text-white">
              About
            </a>
            <a href="#projects" className="transition hover:text-white">
              Projects
            </a>
            <a href="#experience" className="transition hover:text-white">
              Experience
            </a>
            <a href="#documents" className="transition hover:text-white">
              Documents
            </a>
            <a href="#contact" className="transition hover:text-white">
              Contact
            </a>
          </nav>
          {canEdit ? (
            <Button
              size="sm"
              variant="secondary"
              className="bg-white/90 text-ink hover:bg-white"
              onClick={() => setEditOpen(true)}
            >
              <Pencil />
              Edit
            </Button>
          ) : (
            <a href={`mailto:${profile.email}`}>
              <Button size="sm" variant="secondary" className="bg-white/90 text-ink">
                Contact
              </Button>
            </a>
          )}
        </div>
      </header>

      <section id="top" className="relative min-h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          {heroSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={heroSrc}
              alt=""
              className="animate-drift h-full w-full object-cover"
            />
          ) : (
            <div className="animate-drift absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#2f8f78_0%,transparent_35%),radial-gradient(circle_at_80%_10%,#8fd0bc_0%,transparent_28%),linear-gradient(135deg,#071612_0%,#0f4f43_48%,#16332c_100%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/70 to-ink/35" />
          <div className="noise-overlay absolute inset-0" />
        </div>

        <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20">
          <p className="animate-rise delay-1 mb-4 inline-flex items-center gap-2 text-sm uppercase tracking-[0.22em] text-glow">
            <Sparkles className="size-4" />
            Portfolio
          </p>
          <h1 className="animate-rise delay-1 max-w-4xl font-heading text-5xl leading-[0.95] text-white sm:text-6xl md:text-7xl">
            {profile.full_name}
          </h1>
          <p className="animate-rise delay-2 mt-5 max-w-2xl text-lg text-white/85 sm:text-xl">
            {profile.headline}. Building reliable web experiences through careful
            testing, clear documentation, and practical engineering.
          </p>
          <div className="animate-rise delay-3 mt-8 flex flex-wrap gap-3">
            <a href="#projects">
              <Button size="lg" className="bg-glow text-ink hover:bg-white">
                View projects
              </Button>
            </a>
            <a href={`mailto:${profile.email}`}>
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 bg-white/5 text-white hover:bg-white/15 hover:text-white"
              >
                Get in touch
              </Button>
            </a>
          </div>
          <div className="animate-fade delay-3 mt-10 flex flex-wrap gap-4 text-sm text-white/75">
            <span className="inline-flex items-center gap-2">
              <MapPin className="size-4" />
              {profile.location}
            </span>
            <span className="inline-flex items-center gap-2">
              <Mail className="size-4" />
              {profile.email}
            </span>
            {profile.phone ? (
              <span className="inline-flex items-center gap-2">
                <Phone className="size-4" />
                {profile.phone}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <main>
        <section id="about" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-moss">About</p>
              <h2 className="mt-3 font-heading text-4xl text-ink sm:text-5xl">
                IT student and working specialist
              </h2>
              <p className="mt-6 max-w-2xl text-base leading-7 text-foreground/85 sm:text-lg">
                {profile.summary}
              </p>
            </div>
            <div className="rounded-3xl bg-ink p-8 text-white shadow-[0_30px_80px_-40px_rgba(11,31,26,0.7)]">
              <p className="text-sm uppercase tracking-[0.18em] text-glow/80">
                Open to roles
              </p>
              <ul className="mt-6 space-y-4">
                {[
                  "QA Engineer",
                  "Non-Voice Customer Service Representative",
                  "Content Writer",
                ].map((role) => (
                  <li
                    key={role}
                    className="border-b border-white/10 pb-4 text-base leading-6 text-white/90 last:border-0 last:pb-0"
                  >
                    {role}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-12 space-y-8">
            <p className="text-sm font-medium uppercase tracking-[0.14em] text-moss">
              Skills by category
            </p>
            {groupByCategory(skills, SKILL_CATEGORY_ORDER).map((group) => (
              <div key={group.category}>
                <h3 className="font-heading text-xl text-ink">{group.category}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <Badge
                      key={skill.id}
                      variant="secondary"
                      className="rounded-md bg-white/80 px-3 py-1.5 text-sm font-normal text-ink"
                    >
                      {skill.label}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="section-rule mx-auto max-w-6xl" />

        <section id="projects" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm uppercase tracking-[0.18em] text-moss">
              Skill demonstration
            </p>
            <h2 className="mt-3 font-heading text-4xl text-ink sm:text-5xl">
              Websites I built
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Live projects that show product thinking, interface craft, and
              practical delivery beyond traditional QA work.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {projects.map((project, index) => (
              <article
                key={project.id}
                className="group relative overflow-hidden rounded-[1.75rem] bg-white/80 p-8 shadow-[0_20px_60px_-45px_rgba(11,31,26,0.55)] ring-1 ring-border/70 transition duration-500 hover:-translate-y-1 hover:shadow-[0_28px_70px_-40px_rgba(11,31,26,0.6)]"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-moss via-glow to-transparent opacity-80" />
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Project {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-4 font-heading text-3xl text-ink">
                  {project.title}
                </h3>
                <p className="mt-4 text-base leading-7 text-foreground/80">
                  {project.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="rounded-md">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-moss transition group-hover:gap-3"
                >
                  Visit live site
                  <ArrowUpRight className="size-4" />
                </a>
              </article>
            ))}
          </div>
          {projects.length === 0 ? (
            <p className="mt-8 text-sm text-muted-foreground">
              No projects yet. Use Edit to add your first project.
            </p>
          ) : null}
        </section>

        <section
          id="experience"
          className="border-y border-border/70 bg-white/55 py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm uppercase tracking-[0.18em] text-moss">
                Experience
              </p>
              <h2 className="mt-3 font-heading text-4xl text-ink sm:text-5xl">
                Experience by category
              </h2>
            </div>

            <div className="mt-12 space-y-14">
              {groupByCategory(experiences, EXPERIENCE_CATEGORY_ORDER).map(
                (group) => (
                  <section key={group.category} aria-labelledby={`exp-${group.category}`}>
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-border/70 pb-3">
                      <h3
                        id={`exp-${group.category}`}
                        className="font-heading text-2xl text-ink sm:text-3xl"
                      >
                        {group.category}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {group.items.length}{" "}
                        {group.items.length === 1 ? "role" : "roles"}
                      </p>
                    </div>
                    <ol className="space-y-8">
                      {group.items.map((item) => (
                        <li
                          key={item.id}
                          className="grid gap-4 border-l-2 border-moss/30 pl-6 md:grid-cols-[220px_1fr]"
                        >
                          <div>
                            <p className="text-sm font-medium text-moss">
                              {item.period}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {item.organization}
                            </p>
                          </div>
                          <div>
                            <h4 className="font-heading text-xl text-ink sm:text-2xl">
                              {item.title}
                            </h4>
                            <ul className="mt-4 space-y-2">
                              {item.bullets.map((bullet) => (
                                <li
                                  key={bullet}
                                  className="text-sm leading-6 text-foreground/80 sm:text-base"
                                >
                                  {bullet}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>
                ),
              )}
            </div>

            <div className="mt-16">
              <h3 className="font-heading text-2xl text-ink">Education</h3>
              <ul className="mt-6 grid gap-4 md:grid-cols-3">
                {education.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-2xl bg-mist/80 p-5 ring-1 ring-border/60"
                  >
                    <p className="font-medium text-ink">{item.school}</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="documents" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-moss">
                Documents & gallery
              </p>
              <h2 className="mt-3 font-heading text-4xl text-ink sm:text-5xl">
                Files and visuals
              </h2>
            </div>
            {canEdit ? (
              <Button variant="outline" onClick={() => setEditOpen(true)}>
                Manage uploads
              </Button>
            ) : null}
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {documents.map((doc) => (
              <a
                key={doc.id}
                href={`/api/documents/${doc.id}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-4 rounded-2xl bg-white/80 p-5 ring-1 ring-border/70 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-accent p-3 text-moss">
                    <FileText className="size-5" />
                  </div>
                  <div>
                    <p className="font-medium text-ink">{doc.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {doc.filename}
                    </p>
                  </div>
                </div>
                <Download className="size-4 text-muted-foreground" />
              </a>
            ))}
          </div>
          {documents.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              No documents uploaded yet.
            </p>
          ) : null}

          {images.length > 0 ? (
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((image) => (
                <figure
                  key={image.id}
                  className="overflow-hidden rounded-2xl bg-white ring-1 ring-border/70"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/images/${image.id}`}
                    alt={image.title}
                    className="aspect-[4/3] w-full object-cover transition duration-700 hover:scale-[1.03]"
                  />
                  <figcaption className="px-4 py-3 text-sm text-muted-foreground">
                    {image.title}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="mt-8 text-sm text-muted-foreground">
              Add images from Edit to showcase screenshots, certificates, or
              workshop photos.
            </p>
          )}
        </section>

        <section
          id="contact"
          className="relative overflow-hidden border-t border-border/70 bg-ink text-white"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(143,208,188,0.22),transparent_40%)]" />
          <div className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 py-20 sm:flex-row sm:items-end sm:justify-between sm:px-6">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-glow/80">
                Contact
              </p>
              <h2 className="mt-3 max-w-xl font-heading text-4xl sm:text-5xl">
                Let&apos;s talk about QA, support, or your next build.
              </h2>
              <p className="mt-4 max-w-lg text-white/75">
                Based in {profile.location}. Open to QA Engineer, non-voice
                customer service, and content writing roles.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <a href={`mailto:${profile.email}`}>
                <Button size="lg" className="w-full bg-glow text-ink hover:bg-white">
                  <Mail />
                  {profile.email}
                </Button>
              </a>
              {profile.phone ? (
                <a href={`tel:${profile.phone.replace(/\D/g, "")}`}>
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
                  >
                    <Phone />
                    {profile.phone}
                  </Button>
                </a>
              ) : null}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 bg-background/80 py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} {profile.full_name}. Portfolio site.
      </footer>

      {canEdit ? (
        <EditPanel
          open={editOpen}
          onOpenChange={setEditOpen}
          data={data}
          onUpdated={setData}
        />
      ) : null}
    </div>
  );
}
