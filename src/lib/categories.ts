export const EXPERIENCE_CATEGORY_ORDER = [
  "Quality Assurance",
  "IT Support & Maintenance",
  "Leadership",
  "Content Writing",
  "Customer Support",
  "General",
] as const;

export const SKILL_CATEGORY_ORDER = [
  "Quality Assurance",
  "IT Support & Maintenance",
  "Technical Skills",
  "Documentation & Writing",
  "Customer Support",
  "Professional",
  "General",
] as const;

export function groupByCategory<T extends { category: string; sort_order: number }>(
  items: T[],
  order: readonly string[],
): Array<{ category: string; items: T[] }> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const key = item.category || "General";
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }

  const groups: Array<{ category: string; items: T[] }> = [];
  for (const category of order) {
    const list = map.get(category);
    if (!list?.length) continue;
    groups.push({
      category,
      items: [...list].sort((a, b) => a.sort_order - b.sort_order),
    });
    map.delete(category);
  }

  for (const [category, list] of map) {
    groups.push({
      category,
      items: [...list].sort((a, b) => a.sort_order - b.sort_order),
    });
  }

  return groups;
}
