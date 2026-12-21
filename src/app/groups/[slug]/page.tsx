// A group page, assembled as in the community-ui Group template, with one page per group in
// src/data/groups.json. Sections whose data a group doesn't have yet (organizers, a next meetup,
// past meetups) are left out.
import {
  ArrowLink,
  Breadcrumbs,
  Button,
  ContactCard,
  FeatureCard,
  Grid,
  GroupHero,
  Icon,
  NearbyGroups,
  NextMeetupCard,
  OrganizerList,
  PastMeetupList,
  Section,
  SectionHeading,
  SiteFooter,
  type FeatureCardProps,
  type MeetupDetail,
  type NearbyGroup,
  type NextMeetupCardProps,
} from "@troychaplin/community-ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/SiteNav";
import { siteFooter } from "@/content/site";
import {
  getGroup,
  groups,
  nearestGroups,
  regions,
  upcomingMeetup,
  type Meetup,
  type MeetupGroup,
} from "@/data/groups";
import { count, shortDate, timeRange, weekday } from "@/lib/format";
import "./group-page.css";

// Only the groups in the data have pages; any other slug is a 404
export const dynamicParams = false;

export const generateStaticParams = () => groups.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/groups/[slug]">): Promise<Metadata> {
  const group = getGroup((await params).slug);
  return group ? { title: group.name, description: group.description } : {};
}

function nextMeetupCard(group: MeetupGroup, meetup: Meetup): NextMeetupCardProps {
  const details: MeetupDetail[] = [
    { icon: "clock", label: `${weekday(meetup.date, "long")} · ${timeRange(meetup.start, meetup.end)}` },
    { icon: "map-pin", label: meetup.venue },
  ];
  if (meetup.online) details.push({ icon: "video", label: "Also streaming online" });

  return {
    date: meetup.date,
    title: meetup.title,
    details,
    goingLabel: meetup.going ? `${meetup.going} going` : undefined,
    rsvp: group.meetupUrl ? { label: "RSVP on Meetup.com", href: group.meetupUrl } : undefined,
  };
}

function expectations(group: MeetupGroup): FeatureCardProps[] {
  const online = group.format !== "In person";
  return [
    {
      icon: "wrench",
      title: "Workshops",
      description: "Laptops open. Build a block theme, tune performance or fix a plugin together.",
    },
    {
      icon: "presentation",
      title: "Presentation nights",
      description: "Talks from locals, plus five-minute lightning slots for anyone.",
    },
    online
      ? {
          icon: "video",
          title: "Online meetups",
          description: "Join from anywhere, with chat Q&A and a recording afterwards.",
        }
      : {
          icon: "coffee",
          title: "Socials",
          description: "Coffee mornings and after-talk drinks, for meeting people without a laptop in sight.",
        },
  ];
}

function resources(group: MeetupGroup): FeatureCardProps[] {
  const cards: FeatureCardProps[] = [];
  if (group.meetupUrl) {
    cards.push({
      icon: "calendar-days",
      title: "Meetup.com page",
      description: "RSVPs, upcoming dates and group discussion.",
      link: { label: "Visit group page", href: group.meetupUrl, external: true },
      tone: "outline",
    });
  }
  if (group.slackChannel) {
    cards.push({
      icon: "hash",
      title: `#${group.slackChannel}`,
      description: `Chat with the ${group.city} group between meetups: help, job posts and event news.`,
      link: { label: "Join channel", href: "/slack" },
      tone: "outline",
    });
  }
  cards.push(
    {
      icon: "presentation",
      title: "Give a talk",
      description: "Five-minute lightning talks are the friendliest way to share what you've learned.",
      link: { label: "Propose a talk", href: "/speak" },
      tone: "outline",
    },
    {
      icon: "file-text",
      title: "Code of conduct",
      description: "How every group keeps its meetups welcoming, and who to talk to if something's wrong.",
      link: { label: "Read the code", href: "/code-of-conduct" },
      tone: "outline",
    },
  );
  return cards;
}

// The nearest groups with this one among them, west to east like the network map
function nearby(group: MeetupGroup): NearbyGroup[] {
  return [...nearestGroups(group), { group, km: 0 }]
    .sort((a, b) => a.group.coordinates.lng - b.group.coordinates.lng)
    .map(({ group: other, km }) => {
      const base = { code: other.code, name: other.name, region: other.region };
      if (other === group) return { ...base, current: true };
      const next = upcomingMeetup(other);
      const distance = `${count(Math.round(km / 5) * 5)} km`;
      return {
        ...base,
        href: `/groups/${other.slug}`,
        meta: next ? `${distance} · Next ${shortDate(next.date)}` : distance,
      };
    });
}

export default async function GroupPage({ params }: PageProps<"/groups/[slug]">) {
  const group = getGroup((await params).slug);
  if (!group) notFound();

  const next = upcomingMeetup(group);
  const [lead, ...team] = group.organizers ?? [];
  const pastMeetups = group.pastMeetups ?? [];

  const stats = [
    { value: count(group.members), label: "Local members" },
    { value: group.cadence, label: "Meeting cadence" },
    { value: group.format, label: "Format" },
  ];
  if (group.eventsHosted) stats.push({ value: count(group.eventsHosted), label: "Events hosted" });
  if (group.established) stats.push({ value: String(group.established), label: "Established" });

  return (
    <>
      <GroupHero
        header={<SiteNav />}
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: "Meetups", href: "/groups" },
              { label: regions[group.region], href: `/groups?region=${group.region}#directory` },
              { label: group.city },
            ]}
          />
        }
        code={group.code}
        title={group.name}
        region={group.region}
        badges={[
          { label: `${regions[group.region]} line`, tone: "region" },
          ...(next ? [{ label: "Active group", tone: "positive" as const }] : []),
        ]}
        description={group.description}
        stats={stats}
        actions={
          <>
            {group.meetupUrl && (
              <Button href={group.meetupUrl} iconEnd={<Icon name="arrow-up-right" size={16} />}>
                Join on Meetup.com
              </Button>
            )}
            {group.slackChannel && (
              <Button href="/slack" variant="outline">
                #{group.slackChannel} on Slack
              </Button>
            )}
          </>
        }
        aside={next && <NextMeetupCard {...nextMeetupCard(group, next)} elevated />}
      />

      {next && (
        <Section spacing="none" className="group-page__next" aria-label="Next meetup">
          <NextMeetupCard {...nextMeetupCard(group, next)} />
        </Section>
      )}

      <Section>
        <div className={lead ? "group-page__body group-page__body--with-aside" : "group-page__body"}>
          <div className="group-page__main">
            <section className="page-stack" aria-labelledby="expect-title">
              <SectionHeading
                titleId="expect-title"
                title="What to expect"
                description={`${group.name} meets ${group.cadence.toLowerCase()}. Newcomers are always welcome, and every session ends with open Q&A, so bring the problem you've been stuck on.`}
              />
              <Grid columns={3} gap="medium" as="ul">
                {expectations(group).map((item) => (
                  <li key={item.title}>
                    <FeatureCard {...item} />
                  </li>
                ))}
              </Grid>
            </section>
            {pastMeetups.length > 0 && (
              <section className="page-stack desktop-only" aria-labelledby="past-title">
                <SectionHeading titleId="past-title" title="Past meetups" />
                <PastMeetupList
                  items={pastMeetups.map((meetup) => ({
                    date: meetup.date,
                    title: meetup.title,
                    attendance: meetup.attended ? `${meetup.attended} attended` : undefined,
                  }))}
                />
              </section>
            )}
          </div>
          {lead && (
            <aside className="group-page__aside" aria-label="Organizers">
              <ContactCard
                name={lead.name}
                region={group.region}
                role={lead.role}
                handle={lead.handle && `${lead.handle} on Slack`}
                bio={lead.bio}
                actions={group.slackChannel ? [{ label: "Message on Slack", href: "/slack" }] : undefined}
              />
              {team.length > 0 && <OrganizerList people={team} />}
            </aside>
          )}
        </div>
      </Section>

      <Section tone="tint" aria-labelledby="resources-title">
        <div className="page-stack">
          <SectionHeading titleId="resources-title" eyebrow="Station info" title="Links and resources" />
          <Grid columns={4} as="ul">
            {resources(group).map((item) => (
              <li key={item.title}>
                <FeatureCard {...item} />
              </li>
            ))}
          </Grid>
        </div>
      </Section>

      <Section className="desktop-only" aria-labelledby="nearby-title">
        <div className="page-stack">
          <SectionHeading
            titleId="nearby-title"
            eyebrow="Connecting stations"
            title={`Groups near ${group.city}`}
            action={<ArrowLink href="/groups#network-map">Open network map</ArrowLink>}
          />
          <NearbyGroups items={nearby(group)} />
        </div>
      </Section>

      <SiteFooter {...siteFooter} />
    </>
  );
}
