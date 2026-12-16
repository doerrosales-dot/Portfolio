"use client";

import { useRef, useState } from "react";
import {
  FilePlus2,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { PortfolioPayload } from "@/lib/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: PortfolioPayload;
  onUpdated: (data: PortfolioPayload) => void;
};

async function mutate(
  url: string,
  init: RequestInit,
): Promise<PortfolioPayload> {
  const response = await fetch(url, init);
  const payload = (await response.json()) as PortfolioPayload & {
    error?: string;
  };
  if (!response.ok) {
    throw new Error(payload.error || "Request failed");
  }
  return payload;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function EditPanel({ open, onOpenChange, data, onUpdated }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState(data.profile);
  const [skillLabel, setSkillLabel] = useState("");
  const [projectForm, setProjectForm] = useState({
    title: "",
    description: "",
    url: "",
    tags: "",
  });
  const [experienceForm, setExperienceForm] = useState({
    title: "",
    organization: "",
    period: "",
    category: "Quality Assurance",
    bullets: "",
  });
  const [educationForm, setEducationForm] = useState({
    school: "",
    detail: "",
  });
  const [docTitle, setDocTitle] = useState("");
  const [imageTitle, setImageTitle] = useState("");
  const docInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  async function run(action: () => Promise<PortfolioPayload>) {
    setBusy(true);
    setError(null);
    try {
      const next = await action();
      onUpdated(next);
      setProfile(next.profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle className="font-heading text-2xl">
            Edit portfolio
          </SheetTitle>
          <SheetDescription>
            Update your profile, projects, documents, and images. Changes save
            immediately.
          </SheetDescription>
        </SheetHeader>

        {error ? (
          <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <Tabs defaultValue="profile" className="mt-6">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
            <TabsTrigger value="profile" className="flex-none">
              Profile
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex-none">
              Skills
            </TabsTrigger>
            <TabsTrigger value="projects" className="flex-none">
              Projects
            </TabsTrigger>
            <TabsTrigger value="experience" className="flex-none">
              Experience
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex-none">
              Docs
            </TabsTrigger>
            <TabsTrigger value="images" className="flex-none">
              Images
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full name</Label>
              <Input
                id="full_name"
                value={profile.full_name}
                onChange={(e) =>
                  setProfile({ ...profile, full_name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="headline">Headline</Label>
              <Input
                id="headline"
                value={profile.headline}
                onChange={(e) =>
                  setProfile({ ...profile, headline: e.target.value })
                }
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={profile.location}
                  onChange={(e) =>
                    setProfile({ ...profile, location: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile({ ...profile, phone: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={profile.email}
                onChange={(e) =>
                  setProfile({ ...profile, email: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="summary">Summary</Label>
              <Textarea
                id="summary"
                rows={6}
                value={profile.summary}
                onChange={(e) =>
                  setProfile({ ...profile, summary: e.target.value })
                }
              />
            </div>
            <Button
              disabled={busy}
              onClick={() =>
                run(() =>
                  mutate("/api/portfolio", {
                    method: "PUT",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ profile }),
                  }),
                )
              }
            >
              {busy ? <Loader2 className="animate-spin" /> : null}
              Save profile
            </Button>
          </TabsContent>

          <TabsContent value="skills" className="mt-4 space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="New skill"
                value={skillLabel}
                onChange={(e) => setSkillLabel(e.target.value)}
              />
              <Button
                disabled={busy || !skillLabel.trim()}
                onClick={() =>
                  run(async () => {
                    const next = await mutate("/api/skills", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({ label: skillLabel }),
                    });
                    setSkillLabel("");
                    return next;
                  })
                }
              >
                <Plus />
                Add
              </Button>
            </div>
            <ul className="space-y-2">
              {data.skills.map((skill) => (
                <li
                  key={skill.id}
                  className="flex items-center justify-between gap-3 rounded-lg border bg-white/70 px-3 py-2 text-sm"
                >
                  <span>{skill.label}</span>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() =>
                      run(() =>
                        mutate(`/api/skills?id=${skill.id}`, {
                          method: "DELETE",
                        }),
                      )
                    }
                  >
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          </TabsContent>

          <TabsContent value="projects" className="mt-4 space-y-4">
            <div className="space-y-3 rounded-xl border bg-white/70 p-4">
              <Input
                placeholder="Project title"
                value={projectForm.title}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, title: e.target.value })
                }
              />
              <Textarea
                placeholder="Description"
                rows={3}
                value={projectForm.description}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    description: e.target.value,
                  })
                }
              />
              <Input
                placeholder="https://..."
                value={projectForm.url}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, url: e.target.value })
                }
              />
              <Input
                placeholder="Tags (comma separated)"
                value={projectForm.tags}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, tags: e.target.value })
                }
              />
              <Button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    const next = await mutate("/api/projects", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({
                        ...projectForm,
                        tags: projectForm.tags
                          .split(",")
                          .map((t) => t.trim())
                          .filter(Boolean),
                      }),
                    });
                    setProjectForm({
                      title: "",
                      description: "",
                      url: "",
                      tags: "",
                    });
                    return next;
                  })
                }
              >
                <Plus />
                Add project
              </Button>
            </div>
            <ul className="space-y-3">
              {data.projects.map((project) => (
                <li
                  key={project.id}
                  className="rounded-xl border bg-white/70 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{project.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {project.url}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {project.tags.map((tag) => (
                          <Badge key={tag} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      disabled={busy}
                      onClick={() =>
                        run(() =>
                          mutate(`/api/projects?id=${project.id}`, {
                            method: "DELETE",
                          }),
                        )
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </TabsContent>

          <TabsContent value="experience" className="mt-4 space-y-4">
            <div className="space-y-3 rounded-xl border bg-white/70 p-4">
              <Input
                placeholder="Role title"
                value={experienceForm.title}
                onChange={(e) =>
                  setExperienceForm({
                    ...experienceForm,
                    title: e.target.value,
                  })
                }
              />
              <Input
                placeholder="Organization"
                value={experienceForm.organization}
                onChange={(e) =>
                  setExperienceForm({
                    ...experienceForm,
                    organization: e.target.value,
                  })
                }
              />
              <Input
                placeholder="Period"
                value={experienceForm.period}
                onChange={(e) =>
                  setExperienceForm({
                    ...experienceForm,
                    period: e.target.value,
                  })
                }
              />
              <Input
                placeholder="Category (e.g. Quality Assurance)"
                value={experienceForm.category}
                onChange={(e) =>
                  setExperienceForm({
                    ...experienceForm,
                    category: e.target.value,
                  })
                }
              />
              <Textarea
                placeholder="Bullets (one per line)"
                rows={4}
                value={experienceForm.bullets}
                onChange={(e) =>
                  setExperienceForm({
                    ...experienceForm,
                    bullets: e.target.value,
                  })
                }
              />
              <Button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    const next = await mutate("/api/experiences", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({
                        title: experienceForm.title,
                        organization: experienceForm.organization,
                        period: experienceForm.period,
                        category: experienceForm.category,
                        bullets: experienceForm.bullets
                          .split("\n")
                          .map((b) => b.trim())
                          .filter(Boolean),
                      }),
                    });
                    setExperienceForm({
                      title: "",
                      organization: "",
                      period: "",
                      category: "Quality Assurance",
                      bullets: "",
                    });
                    return next;
                  })
                }
              >
                <Plus />
                Add experience
              </Button>
            </div>

            <div className="space-y-3 rounded-xl border bg-white/70 p-4">
              <p className="text-sm font-medium">Add education</p>
              <Input
                placeholder="School"
                value={educationForm.school}
                onChange={(e) =>
                  setEducationForm({
                    ...educationForm,
                    school: e.target.value,
                  })
                }
              />
              <Input
                placeholder="Detail"
                value={educationForm.detail}
                onChange={(e) =>
                  setEducationForm({
                    ...educationForm,
                    detail: e.target.value,
                  })
                }
              />
              <Button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    const next = await mutate("/api/education", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify(educationForm),
                    });
                    setEducationForm({ school: "", detail: "" });
                    return next;
                  })
                }
              >
                <Plus />
                Add education
              </Button>
            </div>

            <ul className="space-y-2">
              {data.experiences.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-lg border bg-white/70 px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-muted-foreground">
                      {item.category} · {item.organization} · {item.period}
                    </p>
                  </div>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() =>
                      run(() =>
                        mutate(`/api/experiences?id=${item.id}`, {
                          method: "DELETE",
                        }),
                      )
                    }
                  >
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          </TabsContent>

          <TabsContent value="documents" className="mt-4 space-y-4">
            <div className="space-y-3 rounded-xl border bg-white/70 p-4">
              <Input
                placeholder="Document title"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
              />
              <input
                ref={docInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.txt,.md,.csv,.xlsx,.pptx"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file || !docTitle.trim()) return;
                  const form = new FormData();
                  form.set("file", file);
                  form.set("title", docTitle.trim());
                  run(async () => {
                    const next = await mutate("/api/documents", {
                      method: "POST",
                      body: form,
                    });
                    setDocTitle("");
                    if (docInputRef.current) docInputRef.current.value = "";
                    return next;
                  });
                }}
              />
              <Button
                disabled={busy || !docTitle.trim()}
                onClick={() => docInputRef.current?.click()}
              >
                <FilePlus2 />
                Upload document
              </Button>
              <p className="text-xs text-muted-foreground">Max 5MB per file.</p>
            </div>
            <ul className="space-y-2">
              {data.documents.map((doc) => (
                <li
                  key={doc.id}
                  className="flex items-center justify-between gap-3 rounded-lg border bg-white/70 px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium">{doc.title}</p>
                    <p className="text-muted-foreground">
                      {doc.filename} · {formatBytes(doc.size_bytes)}
                    </p>
                  </div>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() =>
                      run(() =>
                        mutate(`/api/documents?id=${doc.id}`, {
                          method: "DELETE",
                        }),
                      )
                    }
                  >
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          </TabsContent>

          <TabsContent value="images" className="mt-4 space-y-4">
            <div className="space-y-3 rounded-xl border bg-white/70 p-4">
              <Input
                placeholder="Image title"
                value={imageTitle}
                onChange={(e) => setImageTitle(e.target.value)}
              />
              <input
                ref={imageInputRef}
                type="file"
                className="hidden"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const form = new FormData();
                  form.set("file", file);
                  form.set("title", imageTitle.trim() || file.name);
                  form.set("setAsHero", "false");
                  run(async () => {
                    const next = await mutate("/api/images", {
                      method: "POST",
                      body: form,
                    });
                    setImageTitle("");
                    if (imageInputRef.current) imageInputRef.current.value = "";
                    return next;
                  });
                }}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  disabled={busy}
                  onClick={() => imageInputRef.current?.click()}
                >
                  <ImagePlus />
                  Add image
                </Button>
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => {
                    const input = document.createElement("input");
                    input.type = "file";
                    input.accept = "image/jpeg,image/png,image/webp,image/gif";
                    input.onchange = () => {
                      const file = input.files?.[0];
                      if (!file) return;
                      const form = new FormData();
                      form.set("file", file);
                      form.set("title", imageTitle.trim() || "Hero image");
                      form.set("setAsHero", "true");
                      run(() =>
                        mutate("/api/images", {
                          method: "POST",
                          body: form,
                        }),
                      );
                    };
                    input.click();
                  }}
                >
                  <Upload />
                  Set as hero
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                JPEG, PNG, WebP, or GIF · max 4MB
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {data.images.map((image) => (
                <div
                  key={image.id}
                  className="overflow-hidden rounded-xl border bg-white/70"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/images/${image.id}`}
                    alt={image.title}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 p-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">
                        {image.title}
                      </p>
                      {data.profile.hero_image_id === image.id ? (
                        <Badge variant="secondary" className="mt-1">
                          Hero
                        </Badge>
                      ) : null}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        disabled={busy}
                        title="Use as hero"
                        onClick={() =>
                          run(() =>
                            mutate("/api/images", {
                              method: "PATCH",
                              headers: { "content-type": "application/json" },
                              body: JSON.stringify({
                                id: image.id,
                                setAsHero: true,
                              }),
                            }),
                          )
                        }
                      >
                        <Upload />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() =>
                          run(() =>
                            mutate(`/api/images?id=${image.id}`, {
                              method: "DELETE",
                            }),
                          )
                        }
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
