/*
  The meetup groups, read from groups.json.

  groups.json is placeholder content for the mockups: member counts, organizers and meetups are
  made up, and every meetupUrl points at Meetup's homepage. When the real source is known, replace
  the JSON or this loader. Pages only use what this file exports, and the checks below fail the
  build if a group has an unknown region or province, a duplicate slug or a malformed date.
*/
import type { GroupCardProps } from "@troychaplin/community-ui";
import data from "./groups.json";

/** The community-ui region lines, which colour a group's dot, card and map line */
export type Region = GroupCardProps["region"];

export const regions: Record<Region, string> = {
  bc: "British Columbia",
  prairies: "Prairies",
  ontario: "Ontario",
  quebec: "Québec",
  atlantic: "Atlantic",
  north: "The North",
};

export const provinces = {
  ab: "Alberta",
  bc: "British Columbia",
  mb: "Manitoba",
  nb: "New Brunswick",
  nl: "Newfoundland and Labrador",
  ns: "Nova Scotia",
  nt: "Northwest Territories",
  nu: "Nunavut",
  on: "Ontario",
  pe: "Prince Edward Island",
  qc: "Québec",
  sk: "Saskatchewan",
  yt: "Yukon",
} as const;

export type Province = keyof typeof provinces;

export interface Organizer {
  name: string;
  role?: string;
  /** Slack handle, e.g. "@elena" */
  handle?: string;
  bio?: string;
}

export interface Meetup {
  title: string;
  /** ISO day, e.g. "2027-01-14" */
  date: string;
  /** 24-hour local time, e.g. "18:30" */
  start: string;
  end?: string;
  venue: string;
  /** Also streamed online */
  online: boolean;
  /** RSVPs so far */
  going?: number;
}

export interface PastMeetup {
  title: string;
  date: string;
  attended?: number;
}

export interface MeetupGroup {
  /** The page path: /groups/<slug> */
  slug: string;
  /** Station code shown on cards and the map, e.g. "YOW" */
  code: string;
  name: string;
  city: string;
  province: Province;
  region: Region;
  coordinates: { lat: number; lng: number };
  description: string;
  members: number;
  /** e.g. "Monthly" */
  cadence: string;
  /** e.g. "Hybrid" */
  format: string;
  established?: number;
  eventsHosted?: number;
  meetupUrl?: string;
  /** Channel name on the community Slack, without the # */
  slackChannel?: string;
  /** The first organizer is the group's main contact */
  organizers?: Organizer[];
  nextMeetup?: Meetup;
  /** Newest first */
  pastMeetups?: PastMeetup[];
}

// The JSON as TypeScript reads it: checked for shape here, and for its values below
type GroupJson = Omit<MeetupGroup, "region" | "province"> & { region: string; province: string };
const json: GroupJson[] = data;

const isRegion = (value: string): value is Region => Object.hasOwn(regions, value);
const isProvince = (value: string): value is Province => Object.hasOwn(provinces, value);
const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

function check(group: GroupJson, index: number, all: GroupJson[]): MeetupGroup {
  const fail = (problem: string) => {
    throw new Error(`src/data/groups.json: ${group.slug || `group ${index}`} ${problem}`);
  };
  if (!/^[a-z0-9-]+$/.test(group.slug)) fail("needs a lowercase slug");
  if (all.findIndex((other) => other.slug === group.slug) !== index) fail("has a duplicate slug");
  if (!isRegion(group.region)) return fail(`has an unknown region "${group.region}"`);
  if (!isProvince(group.province)) return fail(`has an unknown province "${group.province}"`);
  const dates = [group.nextMeetup?.date, ...(group.pastMeetups ?? []).map((meetup) => meetup.date)];
  if (dates.some((date) => date !== undefined && !isDay(date))) fail("has a date that isn't YYYY-MM-DD");
  return { ...group, region: group.region, province: group.province };
}

export const groups: MeetupGroup[] = json.map(check);

export const getGroup = (slug: string) => groups.find((group) => group.slug === slug);

/** The day the site was built. A static site can't know today's date, so "upcoming" means after this. */
export const buildDay = new Date().toISOString().slice(0, 10);

/** The group's next meetup, unless it had already happened when the site was built */
export const upcomingMeetup = (group: MeetupGroup) =>
  group.nextMeetup && group.nextMeetup.date >= buildDay ? group.nextMeetup : undefined;

/** Every group's next meetup, soonest first */
export const upcomingMeetups = () =>
  groups
    .flatMap((group) => {
      const meetup = upcomingMeetup(group);
      return meetup ? [{ group, meetup }] : [];
    })
    .sort((a, b) => a.meetup.date.localeCompare(b.meetup.date));

/** Straight-line distance in kilometres */
export function distanceKm(a: MeetupGroup["coordinates"], b: MeetupGroup["coordinates"]) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = radians(b.lat - a.lat);
  const dLng = radians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** The closest other groups, nearest first */
export const nearestGroups = (group: MeetupGroup, limit = 4) =>
  groups
    .filter((other) => other !== group)
    .map((other) => ({ group: other, km: distanceKm(group.coordinates, other.coordinates) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);
