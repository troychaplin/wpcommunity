// Site-wide navigation, footer and calls to action, shared by the pages.
import type {
  AddGroupFormProps,
  CalloutCardProps,
  MobileMenuProps,
  NavLink,
  SiteFooterProps,
  SiteHeaderProps,
} from "@troychaplin/community-ui";

export const navLinks: NavLink[] = [
  { label: "Meetups", href: "/groups" },
  { label: "Events", href: "/events" },
  { label: "Start a group", href: "/start-a-group" },
  { label: "Updates", href: "/updates" },
  { label: "FAQ", href: "/faq" },
];

export const siteHeader: SiteHeaderProps = {
  links: navLinks,
  cta: { label: "Join Slack", href: "/slack" },
};

export const mobileMenu: Omit<MobileMenuProps, "open" | "onClose"> = {
  links: [...navLinks, { label: "Our story", href: "/about" }],
  cta: { label: "Join the Slack", href: "/slack" },
};

export const siteFooter: SiteFooterProps = {
  description: "An independent home for WordPress meetup groups across Canada.",
  cta: { label: "Join the Slack", href: "/slack" },
  columns: [
    {
      title: "Meetups",
      links: [
        { label: "Find a group", href: "/groups" },
        { label: "Upcoming events", href: "/events" },
        { label: "Start a group", href: "/start-a-group" },
      ],
    },
    {
      title: "Community",
      links: [
        { label: "Updates", href: "/updates" },
        { label: "Give a talk", href: "/speak" },
        { label: "WordCamps", href: "/wordcamps" },
      ],
    },
    {
      title: "Help",
      links: [
        { label: "FAQ", href: "/faq" },
        { label: "Code of conduct", href: "/code-of-conduct" },
        { label: "Contact", href: "/contact" },
      ],
    },
  ],
  legal: `© ${new Date().getFullYear()} WP Community.`,
  note: "Independently run. Not affiliated with WordPress.org or the WordPress Foundation.",
};

export const startGroupCallout: CalloutCardProps = {
  title: "No group in your city yet?",
  description: "Start one. A short guide covers finding a venue, lining up speakers and running your first event.",
  cta: { label: "Start a group", href: "/start-a-group" },
};

export const addGroupForm: Pick<AddGroupFormProps, "eyebrow" | "title" | "description" | "note" | "submitLabel"> =
  {
    eyebrow: "Add a station",
    title: "Run a meetup? Put it on the map.",
    description:
      "Tell us about your group and we'll add it to the map and the directory, so people nearby can find you.",
    note: "Expect a reply within a week.",
    submitLabel: "Add my group",
  };
