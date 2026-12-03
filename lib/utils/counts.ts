export interface ProjectCategoryCountInput {
  key: string;
  label: string;
  summaryLabel?: string;
}

export interface ProjectCountable {
  category_key: string;
  is_visible: boolean;
}

export interface ComputedFilterTab {
  key: string;
  label: string;
  count: number;
  displayLabel: string;
}

/**
 * Dynamically computes filter tab counts and summary string from live DB projects.
 * Never hardcode project totals in the UI or CMS.
 */
export function computeProjectFilterStats(
  categories: ProjectCategoryCountInput[],
  projects: ProjectCountable[],
  allLabel = 'All Projects'
): {
  total: number;
  tabs: ComputedFilterTab[];
  summaryText: string;
} {
  const visibleProjects = projects.filter((p) => p.is_visible);
  const total = visibleProjects.length;

  const tabs: ComputedFilterTab[] = [
    {
      key: 'all',
      label: allLabel,
      count: total,
      displayLabel: `${allLabel} (${total})`,
    },
    ...categories.map((cat) => {
      const count = visibleProjects.filter((p) => p.category_key === cat.key).length;
      return {
        key: cat.key,
        label: cat.label,
        count,
        displayLabel: `${cat.label} (${count})`,
      };
    }),
  ];

  const summaryParts = categories
    .map((cat) => {
      const count = visibleProjects.filter((p) => p.category_key === cat.key).length;
      const suffix = cat.summaryLabel?.trim() || cat.label.toLowerCase();
      return `${count} ${suffix}`;
    })
    .filter(Boolean);

  const summaryText =
    summaryParts.length > 1
      ? `${summaryParts.slice(0, -1).join(', ')}, and ${summaryParts[summaryParts.length - 1]}.`
      : `${summaryParts[0] ?? ''}.`;

  return { total, tabs, summaryText };
}

/**
 * Reorders an array of items by moving item from activeIndex to overIndex
 * and normalizing sequential 0-based position indices.
 */
export function reorderByIndex<T extends { position: number }>(
  items: readonly T[],
  fromIndex: number,
  toIndex: number
): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items.map((item, idx) => ({ ...item, position: idx }));
  }

  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  if (!moved) return items.map((item, idx) => ({ ...item, position: idx }));
  next.splice(toIndex, 0, moved);
  return next.map((item, idx) => ({ ...item, position: idx }));
}
