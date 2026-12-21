"use client";

// The /groups directory: every group, filtered by region and a search, listed under each region
// west to east. The filters live in the URL (?region=ontario&q=tor), so the group pages'
// breadcrumbs and the homepage search can link to a filtered list, and a filtered list can be shared.
import {
  Button,
  Grid,
  GroupCard,
  RegionDot,
  RegionFilter,
  SearchBar,
  type GroupCardProps,
  type RegionOption,
} from "@troychaplin/community-ui";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { matchesSearch, type SearchableGroup } from "@/lib/search";

export interface BrowsableGroup {
  card: GroupCardProps;
  search: SearchableGroup;
}

interface GroupBrowserProps {
  /** West to east, the order they're listed in */
  groups: BrowsableGroup[];
  /** "all" first, then the regions in the order to list them */
  options: RegionOption[];
}

/** The directory with the filters read from the URL. Render it inside Suspense: see the page. */
export function GroupBrowser(props: GroupBrowserProps) {
  const params = useSearchParams();
  const region = params.get("region");
  return (
    <GroupBrowserView
      {...props}
      initialRegion={props.options.some((option) => option.value === region) ? region! : "all"}
      initialQuery={params.get("q") ?? ""}
    />
  );
}

// Keeps the address bar in step with the filters, without a navigation or a history entry each
function writeUrl(region: string, query: string) {
  const params = new URLSearchParams();
  if (region !== "all") params.set("region", region);
  if (query.trim()) params.set("q", query.trim());
  const search = params.size ? `?${params}` : "";
  window.history.replaceState(null, "", `${window.location.pathname}${search}${window.location.hash}`);
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** The directory itself. On its own it starts unfiltered: the static HTML, before the URL is read. */
export function GroupBrowserView({
  groups,
  options,
  initialRegion = "all",
  initialQuery = "",
}: GroupBrowserProps & { initialRegion?: string; initialQuery?: string }) {
  const [region, setRegion] = useState(initialRegion);
  const [query, setQuery] = useState(initialQuery);

  const changeRegion = (value: string) => {
    setRegion(value);
    writeUrl(value, query);
  };
  const changeQuery = (value: string) => {
    setQuery(value);
    writeUrl(region, value);
  };
  const reset = () => {
    setRegion("all");
    setQuery("");
    writeUrl("all", "");
  };

  const shown = groups.filter(
    ({ card, search }) => (region === "all" || card.region === region) && matchesSearch(search, query),
  );
  const lines = options.filter((option) => option.region && shown.some(({ card }) => card.region === option.region));
  const regionLabel = options.find((option) => option.value === region)?.label;
  const filtered = region !== "all" || query.trim() !== "";

  const summary = [
    plural(shown.length, "group"),
    region !== "all" && `in ${regionLabel}`,
    query.trim() && `matching “${query.trim()}”`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="groups-page__browser">
      <div className="groups-page__filters">
        <SearchBar
          className="groups-page__search"
          value={query}
          onChange={changeQuery}
          onSubmit={changeQuery}
          label="Search groups"
          placeholder="City, province or postal code"
          submitLabel="Search"
        />
        <RegionFilter label="Region" variant="responsive" options={options} value={region} onChange={changeRegion} />
      </div>

      <p className="groups-page__summary" aria-live="polite">
        {summary}
        {filtered && shown.length > 0 && (
          <>
            {" · "}
            <button type="button" className="groups-page__clear" onClick={reset}>
              Show all
            </button>
          </>
        )}
      </p>

      {shown.length === 0 ? (
        <div className="groups-page__empty">
          <p>No groups match. Try a nearby city or your province, or browse them all.</p>
          <Button variant="outline" onClick={reset}>
            Show all groups
          </Button>
        </div>
      ) : (
        lines.map((line) => {
          const cards = shown.filter(({ card }) => card.region === line.region).map(({ card }) => card);
          return (
            <section key={line.value} className="groups-page__line" aria-labelledby={`line-${line.value}`}>
              <h3 id={`line-${line.value}`} className="groups-page__line-title">
                <RegionDot region={line.region!} />
                {line.label}
                <span className="groups-page__line-count">{plural(cards.length, "group")}</span>
              </h3>
              <Grid columns={3} as="ul" className="desktop-only">
                {cards.map((card) => (
                  <li key={card.href}>
                    <GroupCard {...card} headingLevel={4} />
                  </li>
                ))}
              </Grid>
              <Grid columns={2} gap="small" as="ul" className="mobile-only">
                {cards.map((card) => (
                  <li key={card.href}>
                    <GroupCard {...card} headingLevel={4} variant="compact" />
                  </li>
                ))}
              </Grid>
            </section>
          );
        })
      )}
    </div>
  );
}
