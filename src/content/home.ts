// Homepage copy, from the community-ui Pages template. The updates and FAQ are placeholder content
// until those sections have a source; group facts and meetups come from src/data/groups.json, and
// copy shared with other pages is in site.ts.
import type { FaqItem, PostCardProps, RouteStep, SlackCardProps } from "@troychaplin/community-ui";

export const hero = {
  title: "Find your WordPress people,",
  highlight: "coast to coast.",
  description:
    "Free, volunteer-run meetups for developers, designers, bloggers and the WordPress-curious. Always beginner-friendly.",
};

export const routeSteps: RouteStep[] = [
  {
    title: "Find a meetup",
    description: "Browse groups near you and RSVP to the next event. Bring a laptop, or just curiosity.",
    link: { label: "Browse groups", href: "/groups" },
    region: "bc",
  },
  {
    title: "Join the Slack",
    description: "Ask questions, share wins and meet people in your city's channel between events.",
    link: { label: "Get an invite", href: "/slack" },
    region: "prairies",
  },
  {
    title: "Give a talk",
    description: "Five-minute lightning talks are the friendliest way to share what you've learned.",
    link: { label: "Propose a talk", href: "/speak" },
    region: "ontario",
  },
  {
    title: "Attend a WordCamp",
    description: "Canadian WordCamps bring the whole community together for a weekend each year.",
    link: { label: "See WordCamps", href: "/wordcamps" },
    region: "quebec",
  },
];

export const slackCard: SlackCardProps = {
  eyebrow: "Between meetups",
  title: "Join 2,900 people on the WP Community Slack",
  description: "City channels, job posts, help threads and the occasional cat photo.",
  channel: "# yow-ottawa",
  messages: [
    {
      author: "Elena Rostova",
      time: "10:42",
      text: "Slides from last night's block themes clinic are up 🎉",
      region: "ontario",
    },
    {
      author: "Marcus Chen",
      time: "10:47",
      text: "Anyone up for coffee hours at the library Saturday?",
      region: "bc",
    },
  ],
  cta: { label: "Get your invite", href: "/slack" },
};

export const posts: PostCardProps[] = [
  {
    href: "/updates/toronto-fse-workshop",
    tag: "Recap",
    tagRegion: "ontario",
    date: "2026-12-12",
    title: "Toronto's Full Site Editing workshop drew 140 people",
    excerpt: "Slides, recordings and starter theme files are now in the shared library.",
    linkLabel: "Read recap",
  },
  {
    href: "/updates/wordcamp-canada-organizers",
    tag: "WordCamp",
    tagRegion: "prairies",
    date: "2026-12-04",
    title: "WordCamp Canada 2027 is calling for organizers",
    excerpt:
      "The national WordCamp needs volunteers for every role, no experience required. Here's how to get involved.",
    linkLabel: "How to get involved",
  },
  {
    href: "/updates/welcome-guide",
    tag: "Resource",
    tagRegion: "quebec",
    date: "2026-11-18",
    title: "A welcome guide for first-time attendees",
    excerpt: "What to expect, what to bring and how to find your feet at your first meetup.",
    linkLabel: "Download guide",
  },
];

export const faqs: FaqItem[] = [
  {
    question: "Do I need to be a developer to attend?",
    answer:
      "Not at all. Meetups welcome bloggers, designers, marketers, store owners and total beginners. Many groups run a dedicated beginner track.",
  },
  {
    question: "Are meetups free to attend?",
    answer:
      "Yes. Every meetup is free and run by volunteers. Some venues ask you to register so they know how many people to expect.",
  },
  {
    question: "How do I get my group listed?",
    answer:
      "Send its name and a link to its Meetup page or website through the Put it on the map form. Expect a reply within a week.",
  },
  {
    question: "How do I give a talk at my local group?",
    answer:
      "Message your group's organizers on Slack or use the Propose a talk form. Lightning talks of five minutes are a great start.",
  },
  {
    question: "What does it take to start a new group?",
    answer: "A few interested people and a place to meet. The Start a group guide walks you through the rest.",
  },
];
