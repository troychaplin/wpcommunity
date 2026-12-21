// The meetup directory: the network map, then every group by region with a search and a region
// filter. There's no community-ui template for it; it's built from the Pages template's parts.
import { CalloutCard, Hero, NetworkMap, Section, SectionHeading, SiteFooter } from "@troychaplin/community-ui";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AddGroupSection } from "@/components/AddGroupSection";
import { GroupBrowser, GroupBrowserView, type BrowsableGroup } from "@/components/GroupBrowser";
import { SiteNav } from "@/components/SiteNav";
import { networkMap } from "@/content/network-map";
import { addGroupForm, siteFooter, startGroupCallout } from "@/content/site";
import { groups, provinces, regions, upcomingMeetups } from "@/data/groups";
import { activeRegions, groupCard, mapStations, regionOptions, searchableGroup, totals } from "@/lib/cards";
import { shortDate, weekday } from "@/lib/format";
import "./groups.css";

export const metadata: Metadata = {
  title: "Meetup groups",
  description: `All ${groups.length} WordPress meetup groups in Canada, by region, with their next meetups.`,
};

// groups.json lists them west to east, the way the map and the directory read
const browsable: BrowsableGroup[] = groups.map((group) => ({ card: groupCard(group), search: searchableGroup(group) }));

const upcoming = upcomingMeetups();
const next = upcoming[0];

export default function GroupsPage() {
  return (
    <>
      <Hero
        header={<SiteNav />}
        eyebrow={`${totals.groups} groups · ${totals.provinces} provinces · ${activeRegions.length} lines`}
        title="Every meetup,"
        highlight="on one map."
        description="Volunteer-run WordPress groups from Victoria to Halifax. Find the one nearest you and drop in to its next meetup. Everyone's welcome, whatever you do with WordPress."
        stats={[
          { value: totals.groups, label: "Groups" },
          { value: totals.members, label: "Members" },
          { value: upcoming.length, label: "Upcoming meetups" },
        ]}
        media={
          <NetworkMap
            id="network-map"
            label="Map of WordPress meetup groups across Canada"
            width={networkMap.width}
            height={networkMap.height}
            stations={mapStations}
            lines={networkMap.lines}
            legendLabel="Lines"
            legend={activeRegions.map((region) => ({ region, label: regions[region] }))}
            highlight={next?.group.slug}
            callout={
              next && {
                ...networkMap.callout,
                eyebrow: `Next stop · ${weekday(next.meetup.date)} ${shortDate(next.meetup.date)}`,
                title: next.meetup.title,
                meta: next.meetup.going ? `${next.group.name} · ${next.meetup.going} going` : next.group.name,
                href: `/groups/${next.group.slug}`,
              }
            }
          />
        }
      />

      <Section id="directory" tone="tint" aria-labelledby="directory-title">
        <div className="page-stack">
          <SectionHeading
            titleId="directory-title"
            eyebrow="Directory"
            title="Find your group"
            description="Listed west to east, the way the lines run. Search by city, province or postal code, or pick a region."
          />
          {/* The filters come from the URL, which isn't known when the page is built: the static
              HTML lists every group, and the filtered list replaces it in the browser. */}
          <Suspense fallback={<GroupBrowserView groups={browsable} options={regionOptions} />}>
            <GroupBrowser groups={browsable} options={regionOptions} />
          </Suspense>
        </div>
      </Section>

      <Section>
        <div className="page-split">
          <div className="page-column">
            <CalloutCard {...startGroupCallout} />
          </div>
          <AddGroupSection
            {...addGroupForm}
            provinces={Object.entries(provinces).map(([value, label]) => ({ value, label }))}
          />
        </div>
      </Section>

      <SiteFooter {...siteFooter} />
    </>
  );
}
