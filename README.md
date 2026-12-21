# wpcommunity.ca

A directory of WordPress meetups and community across Canada.

Built with [Next.js](https://nextjs.org) 16 (App Router) as a static export: `pnpm build` writes every page to plain HTML in `out/`, so the site needs no server and is hosted on [Spacefast](https://spacefast.com). The UI comes from [`@troychaplin/community-ui`](https://troychaplin.github.io/community-ui/), and the pages follow its Pages and Group templates.

## Getting started

Requires Node 22 or newer and pnpm.

```bash
pnpm install
```

```bash
pnpm dev
```

This runs the site at [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | Starts the Next.js dev server |
| `pnpm build` | Type-checks and writes the static site to `out/` |
| `pnpm start` | Serves `out/` as static files, the way the host will. Run `pnpm build` first |
| `pnpm lint` | Runs ESLint with Next's recommended rules |
| `pnpm typecheck` | Generates route types, then runs TypeScript |
| `pnpm run deploy` | Builds and publishes `out/` from your machine. An escape hatch: see [docs/deployment.md](docs/deployment.md) |

## Where things live

| Path | Contents |
| --- | --- |
| `src/app/layout.tsx` | The HTML shell, site-wide metadata, the community-ui stylesheet and `page-layout.css`, the layout the pages share |
| `src/app/providers.tsx` | Routes community-ui's links through `next/link` |
| `src/app/page.tsx` | The homepage, with its layout CSS in `home.css` |
| `src/app/groups/page.tsx` | The directory at `/groups`: the network map and every group, with a search and region filter |
| `src/app/groups/[slug]/page.tsx` | One page per meetup group, with its layout CSS in `group-page.css` |
| `src/components/` | Client components for the interactive parts: the header and mobile menu, the searches, the region filters and the add-group form |
| `src/content/` | Page copy: the navigation, footer and calls to action (`site.ts`), the homepage text (`home.ts`) and the network map layout (`network-map.ts`) |
| `src/data/` | The meetup groups (`groups.json`) and their typed loader and helpers (`groups.ts`) |
| `src/lib/` | Building component props from the groups (`cards.ts`), matching searches (`search.ts`), and date, time and number formatting (`format.ts`) |
| `src/app/icon.svg` | The favicon: the community-ui logo mark, a stand-in until the site has its own icon |

Files to serve as they are, such as images, go in a `public/` folder at the root, which doesn't exist yet.

A page is a folder under `src/app/` with a `page.tsx`. Each one is prerendered to HTML at build time. Because the site is a static export, server-only features (route handlers that read the request, cookies, rewrites, image optimization) aren't available. Interactive parts must be Client Components (`"use client"`); pages pass them plain data.

The directory's filters live in the URL (`/groups?region=ontario&q=tor`), so other pages can link to a filtered list. The URL isn't known when the page is built, so the static HTML lists every group and the browser applies the filters. A search matches a city, group name, station code, province or region from the start of a word, and a postal code matches its province.

## Meetup group data

`src/data/groups.json` is placeholder content for the mockups until the real source is decided: member counts, organizers and meetups are made up, and every `meetupUrl` points at Meetup's homepage. Each group gets a page at `/groups/<slug>`. Optional fields (`organizers`, `nextMeetup`, `pastMeetups`, `established`, `eventsHosted`) leave their sections out when missing. `groups.ts` describes every field and fails the build on an unknown region or province, a duplicate slug or a malformed date.

The site is static, so "upcoming" means after the day of the build: a meetup that has passed drops off at the next build. To put a new group on the network map, give it a station position in `src/content/network-map.ts`.

## Deploying

Spacefast is connected to this repository: every push to `main` is built and published live, and other branches get a preview URL. Build settings are in `sf.jsonc`. See [docs/deployment.md](docs/deployment.md) and [docs/releasing.md](docs/releasing.md).
