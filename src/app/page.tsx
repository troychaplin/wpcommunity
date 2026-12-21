// The homepage, assembled as in the community-ui Pages template. Group cards, the map and the
// upcoming meetups come from src/data/groups.json; the rest of the copy is in src/content/home.ts.
import {
  ArrowLink,
  CalloutCard,
  EventCard,
  FaqList,
  Grid,
  Hero,
  NetworkMap,
  PostCard,
  RouteSteps,
  Section,
  SectionHeading,
  SiteFooter,
  SlackCard,
} from "@troychaplin/community-ui";
import { AddGroupSection } from "@/components/AddGroupSection";
import { GroupDirectory } from "@/components/GroupDirectory";
import { GroupSearch } from "@/components/GroupSearch";
import { SiteNav } from "@/components/SiteNav";
import { faqs, hero, posts, routeSteps, slackCard } from "@/content/home";
import { networkMap } from "@/content/network-map";
import { addGroupForm, siteFooter, startGroupCallout } from "@/content/site";
import { groups, provinces, upcomingMeetups } from "@/data/groups";
import { eventCard, groupCard, mapStations, regionOptions, searchableGroup, totals } from "@/lib/cards";
import "./home.css";

// Biggest groups first, so "All of Canada" leads with them
const groupCards = [...groups].sort((a, b) => b.members - a.members).map(groupCard);
const upcoming = upcomingMeetups();

export default function Home() {
  return (
    <>
      <Hero
        eyebrow={`${totals.groups} groups · ${totals.provinces} provinces · one community`}
        title={hero.title}
        highlight={hero.highlight}
        description={hero.description}
        stats={[
          { value: totals.members, label: "Members" },
          { value: upcoming.length, label: "Upcoming meetups" },
        ]}
        header={<SiteNav />}
        search={<GroupSearch groups={groups.map(searchableGroup)} />}
        media={
          <NetworkMap
            label="Map of WordPress meetup groups across Canada"
            width={networkMap.width}
            height={networkMap.height}
            stations={mapStations}
            lines={networkMap.lines}
          />
        }
      />

      {upcoming.length > 0 && (
        <Section className="desktop-only" aria-labelledby="upcoming-title">
          <div className="page-stack">
            <SectionHeading
              titleId="upcoming-title"
              eyebrow="Departures"
              title="Upcoming meetups"
              action={<ArrowLink href="/events">All events</ArrowLink>}
            />
            <Grid columns={4} gap="medium" as="ul">
              {upcoming.slice(0, 4).map((item) => (
                <li key={item.group.slug}>
                  <EventCard {...eventCard(item)} />
                </li>
              ))}
            </Grid>
          </div>
        </Section>
      )}

      <Section tone="tint" aria-labelledby="groups-title">
        <div className="page-stack">
          <SectionHeading
            titleId="groups-title"
            eyebrow={`${groups.length} groups`}
            title="Local meetup groups"
            description="Every group is run by local volunteers. Drop in once, or become a regular — there's always a seat."
          />
          <GroupDirectory
            cards={groupCards}
            options={regionOptions}
            viewAll={{ label: `View all ${groups.length} groups`, href: "/groups" }}
          />
        </div>
      </Section>

      <Section aria-labelledby="route-title">
        <div className="page-stack page-stack--loose">
          <SectionHeading
            titleId="route-title"
            eyebrow="Your route in"
            title="New here? Four stops to feeling at home."
            description="No experience needed. Most people start by showing up once — the rest tends to follow."
          />
          <RouteSteps steps={routeSteps} />
        </div>
      </Section>

      <Section spacing="none" className="home-page__involved">
        <div className="page-split">
          <div className="page-column">
            <SlackCard {...slackCard} />
            <CalloutCard {...startGroupCallout} />
          </div>
          <AddGroupSection
            {...addGroupForm}
            provinces={Object.entries(provinces).map(([value, label]) => ({ value, label }))}
          />
        </div>
      </Section>

      <Section tone="tint" className="desktop-only" aria-labelledby="updates-title">
        <div className="page-stack">
          <SectionHeading
            titleId="updates-title"
            eyebrow="Notices"
            title="Community updates"
            action={<ArrowLink href="/updates">All updates</ArrowLink>}
          />
          <Grid columns={3} as="ul">
            {posts.map((post) => (
              <li key={post.href}>
                <PostCard {...post} />
              </li>
            ))}
          </Grid>
        </div>
      </Section>

      <Section className="desktop-only" aria-labelledby="faq-title">
        <div className="home-page__faq">
          <SectionHeading
            titleId="faq-title"
            eyebrow="Information desk"
            title="Common questions"
            description="Can't find what you need? Ask in #help on Slack and someone will point the way."
          />
          <FaqList items={faqs} defaultOpen={[0]} />
        </div>
      </Section>

      <SiteFooter {...siteFooter} />
    </>
  );
}
