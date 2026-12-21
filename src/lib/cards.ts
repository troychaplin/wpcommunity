// Turns groups and meetups into community-ui props. Pages build these on the server and hand them
// to client components as plain data.
import type { EventCardProps, GroupCardProps, MapStation, RegionOption } from "@troychaplin/community-ui";
import { networkMap } from "@/content/network-map";
import { groups, provinces, regions, type Meetup, type MeetupGroup, type Region } from "@/data/groups";
import { clockTime, count, weekday } from "@/lib/format";
import type { SearchableGroup } from "@/lib/search";

export const groupCard = (group: MeetupGroup): GroupCardProps => ({
  href: `/groups/${group.slug}`,
  code: group.code,
  name: group.name,
  region: group.region,
  regionLabel: provinces[group.province],
  description: group.description,
  stats: [
    { value: count(group.members), label: "Members" },
    { value: group.cadence, label: "Cadence" },
    { value: group.format, label: "Format" },
  ],
  // GroupCard draws an avatar stack whenever it gets a list, so leave out an empty one
  organizers: group.organizers?.length ? group.organizers.map(({ name }) => ({ name })) : undefined,
});

export const eventCard = ({ group, meetup }: { group: MeetupGroup; meetup: Meetup }): EventCardProps => ({
  href: `/groups/${group.slug}`,
  title: meetup.title,
  date: meetup.date,
  timeLabel: `${weekday(meetup.date)} · ${clockTime(meetup.start)}`,
  group: { code: group.code, name: group.city, region: group.region },
  goingLabel: meetup.going ? `${meetup.going} going` : undefined,
});

/** The regions that have a group, west to east */
export const activeRegions = (Object.keys(regions) as Region[]).filter((region) =>
  groups.some((group) => group.region === region),
);

/** "All of Canada", then each region that has a group */
export const regionOptions: RegionOption[] = [
  { value: "all", label: "All of Canada" },
  ...activeRegions.map((region) => ({ value: region, label: regions[region], region })),
];

/** A station for every group placed on the network map */
export const mapStations: MapStation[] = groups.flatMap((group) => {
  const place = networkMap.stations[group.slug];
  return place ? [{ id: group.slug, name: group.city, code: group.code, href: `/groups/${group.slug}`, ...place }] : [];
});

export const searchableGroup = (group: MeetupGroup): SearchableGroup => ({
  slug: group.slug,
  province: group.province,
  names: [group.city, group.name, group.code, group.slug],
  places: [provinces[group.province], group.province, regions[group.region]],
});

/** Totals for hero stats */
export const totals = {
  groups: groups.length,
  provinces: new Set(groups.map((group) => group.province)).size,
  /** Rounded down to the hundred, for "8,300+" */
  members: `${count(Math.floor(groups.reduce((total, group) => total + group.members, 0) / 100) * 100)}+`,
};
