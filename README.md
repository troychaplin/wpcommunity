# wpcommunity.ca

A directory of WordPress meetups and community across Canada.

Built with [Next.js](https://nextjs.org) 16 (App Router) as a static export: `pnpm build` writes every page to plain HTML in `out/`, so the site needs no server and is hosted on [Spacefast](https://spacefast.com).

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
| `src/app/layout.tsx` | The HTML shell and site-wide metadata |
| `src/app/page.tsx` | The homepage |
| `src/app/example/page.tsx` | An example page |
| `public/` | Static files served from the site root (favicon, touch icon) |

A page is a folder under `src/app/` with a `page.tsx`. Each one is prerendered to HTML at build time. Because the site is a static export, server-only features (route handlers that read the request, cookies, rewrites, image optimization) aren't available.

## Deploying

Pushing a `v*` tag publishes `out/` to Spacefast through GitHub Actions. See [docs/deployment.md](docs/deployment.md) and [docs/releasing.md](docs/releasing.md).
