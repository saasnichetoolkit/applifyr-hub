import { createFileRoute, Link } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useMemo } from "react";
import { z } from "zod";

import { AppCard } from "@/components/app-card";
import { ALL_CATEGORIES, DirectoryControls } from "@/components/directory-controls";
import { Button } from "@/components/ui/button";
import { CATEGORIES, categoryLabel, isKnownCategory } from "@/lib/categories";
import { approvedAppsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

const exploreSearchSchema = z.object({
  q: fallback(z.string(), "").default(""),
  category: fallback(z.string(), ALL_CATEGORIES).default(ALL_CATEGORIES),
});

export const Route = createFileRoute("/explore")({
  validateSearch: zodValidator(exploreSearchSchema),
  loader: ({ context }) => context.queryClient.ensureQueryData(approvedAppsQuery),
  head: () => ({
    meta: [
      { title: "Explore the directory — APPLIFYR" },
      {
        name: "description",
        content:
          "Search and filter every approved indie web app in the APPLIFYR directory by name, tagline or category.",
      },
      { property: "og:title", content: "Explore the directory — APPLIFYR" },
      {
        property: "og:description",
        content: "Search and filter every approved indie web app in the APPLIFYR directory.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Explore,
});

function Explore() {
  const { data: apps } = useSuspenseQuery(approvedAppsQuery);
  const { q, category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const selectedCategory = isKnownCategory(category) ? category : ALL_CATEGORIES;

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const app of apps) {
      if (!app.category) continue;
      counts.set(app.category, (counts.get(app.category) ?? 0) + 1);
    }
    return counts;
  }, [apps]);

  const browseCategories = useMemo(
    () =>
      CATEGORIES.map((item) => ({ ...item, count: categoryCounts.get(item.slug) ?? 0 }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
    [categoryCounts],
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return apps.filter((app) => {
      if (selectedCategory !== ALL_CATEGORIES && app.category !== selectedCategory) return false;
      if (!needle) return true;
      return [app.title, app.tagline, app.description, app.category]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(needle));
    });
  }, [apps, q, selectedCategory]);

  const setQuery = (value: string) => {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: (prev) => ({ ...prev, q: value }),
    });
  };

  const setCategory = (value: string) => {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: (prev) => ({ ...prev, category: value }),
    });
  };

  const clearFilters = () => {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: { q: "", category: ALL_CATEGORIES },
    });
  };

  const hasFilters = q.trim().length > 0 || selectedCategory !== ALL_CATEGORIES;

  return (
    <div className="glow-indigo">
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="glow-aqua absolute inset-0 -z-10" aria-hidden />
        <div className="mx-auto w-full max-w-6xl px-5 pt-16 pb-14 md:pt-24 md:pb-20">
          <p className="label-mono text-accent">The APPLIFYR directory</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[1.05] font-bold tracking-tight text-foreground md:text-6xl">
            Find your next useful app.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Search every reviewed listing by name or purpose, then browse 55 categories to find a
            tool that fits the way you work.
          </p>

          <div className="mt-9 rounded-2xl border border-border/80 bg-card/70 p-4 md:p-5">
            <DirectoryControls
              query={q}
              onQueryChange={setQuery}
              category={selectedCategory}
              onCategoryChange={setCategory}
            />
          </div>

          <div className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
            <p className="flex items-baseline gap-2">
              <span className="font-mono text-xl font-medium text-foreground tabular-nums">
                {apps.length}
              </span>
              <span className="label-mono text-muted-foreground">Reviewed apps</span>
            </p>
            <p className="flex items-baseline gap-2">
              <span className="font-mono text-xl font-medium text-foreground tabular-nums">
                {categoryCounts.size}
              </span>
              <span className="label-mono text-muted-foreground">Active categories</span>
            </p>
            <p className="flex items-baseline gap-2">
              <span className="font-mono text-xl font-medium text-foreground tabular-nums">
                {CATEGORIES.length}
              </span>
              <span className="label-mono text-muted-foreground">Total categories</span>
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="browse-categories" className="border-b border-border/60">
        <div className="mx-auto w-full max-w-6xl px-5 py-14">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="label-mono text-accent">Browse by category</p>
              <h2
                id="browse-categories"
                className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground"
              >
                Start with what you need
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Choose a category to narrow the listings below. Categories with apps appear first.
              </p>
            </div>
            <Link
              to="/categories"
              className="inline-flex shrink-0 items-center gap-2 font-mono text-xs tracking-wider text-muted-foreground uppercase transition-colors hover:text-accent"
            >
              All {CATEGORIES.length} categories
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {browseCategories.map((item) => (
              <Link
                key={item.slug}
                to="/explore"
                search={{ q: "", category: item.slug }}
                hash="directory-listings"
                className={cn(
                  "group rounded-xl border border-border/80 bg-card/60 p-5 transition-colors hover:border-accent/60",
                  selectedCategory === item.slug && "border-accent/60 bg-accent/5",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {item.label}
                  </h3>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-accent" />
                </div>
                <p className="mt-3 font-mono text-xs text-muted-foreground tabular-nums">
                  {item.count} {item.count === 1 ? "reviewed app" : "reviewed apps"}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section
        id="directory-listings"
        aria-labelledby="directory-results"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-14"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label-mono text-accent">Reviewed listings</p>
            <h2
              id="directory-results"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground"
            >
              {selectedCategory === ALL_CATEGORIES
                ? "All apps"
                : `${categoryLabel(selectedCategory)} apps`}
            </h2>
          </div>
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            {filtered.length} {filtered.length === 1 ? "result" : "results"}
          </p>
        </div>

        {filtered.length > 0 ? (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((app) => (
              <AppCard key={app.id} app={app} />
            ))}
          </div>
        ) : (
          <div className="mt-7 rounded-xl border border-dashed border-border bg-card/40 p-12 text-center md:p-14">
            <p className="font-display text-xl font-semibold text-foreground">No apps match yet</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              Nothing here fits that search. Try a broader word, or clear the filters to see every
              reviewed app again.
            </p>
            {hasFilters ? (
              <Button variant="outline" className="mt-6 rounded-md" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null}
          </div>
        )}
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 pb-16">
        <div className="glow-aqua rounded-2xl border border-border/70 bg-card/60 p-8 md:flex md:items-center md:justify-between md:gap-8">
          <div>
            <p className="label-mono text-accent">For builders</p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground">
              Know an app that belongs here?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Send it in for an automatic review and give a useful tool another way to be found.
            </p>
          </div>
          <Button asChild size="lg" className="mt-6 shrink-0 rounded-md md:mt-0">
            <Link to="/submit">
              Submit an app
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
