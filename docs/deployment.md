# Deployment

The site is hosted on [Spacefast](https://spacefast.com) and served at
<https://wpcommunity.ca/>. Spacefast is connected to this GitHub repository and
builds it itself:

- **A push or merge to `main`** builds the site and publishes it live.
- **A push to any other branch**, including a pull request's branch, builds a
  preview with its own URL. The live site doesn't change.

There's no deploy token and no GitHub secret. The site's space is `wpcommunity`
on the `troychaplin` team. Its Spacefast address,
<https://wpcommunity.space.fast/>, redirects to the domain.

> **The space is private.** Spaces start private, so a visitor who isn't signed
> in to Spacefast with access gets a "This Space is private" page (status 403).
> Opening it to everyone is a sharing setting on the space, separate from
> deploying: see [Share and access](https://spacefast.com/docs/share).

Day-to-day use (shipping, previews, rolling back) is in
[releasing.md](releasing.md).

## How it works

```text
git push / merge a pull request → main
        │
        ▼
GitHub notifies Spacefast (Spacefast GitHub app, webhook)
        │
        ▼
Spacefast build for the wpcommunity space
  corepack enable && pnpm install --frozen-lockfile → pnpm build → out/
        │
        ▼
new immutable version (v1, v2, …) → promoted to the live channel
        │
        ▼
https://wpcommunity.ca
```

1. GitHub tells Spacefast about the push through the Spacefast GitHub app.
2. Spacefast checks out that commit, installs with the committed lockfile, and
   runs `pnpm build`. That runs `next build`, which type-checks and writes the
   static export to `out/` (`output: "export"` in `next.config.ts`). Spacefast
   loads its own Next.js adapter during the build, which needs no config.
3. Spacefast publishes `out/` as a new **immutable version** and makes it live.
   The version records the branch and commit it came from.
4. Pushes to other branches go through the same build, but they produce a
   preview version and leave live alone.

The settings for steps 2 and 3 live in [`sf.jsonc`](../sf.jsonc) at the
project root. Spacefast would detect Next.js and `pnpm build` on its own. The
file pins the output folder and the 404 behaviour described below.

### What Spacefast doesn't check

Spacefast runs `pnpm build`, which type-checks, but not `pnpm lint`. It also
doesn't wait for GitHub checks: a push to `main` goes live as soon as it
builds, whatever CI says.

Pull requests run [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)
(lint, typecheck, build). To keep a failing change off `main`, merge through
pull requests. To enforce that, add a branch protection rule on GitHub that
requires the **CI / check** job to pass before merging.

### Build environment

Spacefast builds with **Node 26** and pnpm 12, and the Node version can't be
changed. It ignores `.nvmrc` and `engines`. Local development and CI use the
Node 22 in `.nvmrc`. If a build passes locally but fails on Spacefast, the Node
difference is the first thing to check.

### Static export, 404s and no SPA fallback

`next build` writes one HTML file per page (`index.html`, `groups.html`,
`groups/ottawa.html`, …) plus `404.html`. Spacefast serves `groups.html` at
`/groups` (clean URLs are on by default). `"fallback"` in `sf.jsonc` sends any
URL that matches no file to `404.html` with a 404 status, so an unknown URL
never gets the homepage.

Because there's no server, Next.js features that need one aren't available:
request-time route handlers, cookies and headers, rewrites and redirects in
`next.config.ts`, and image optimization (`images.unoptimized` is on).

## Configuration

| Where | What |
| --- | --- |
| [`sf.jsonc`](../sf.jsonc) | Build output folder (`out`) and the 404 fallback |
| Spacefast → `wpcommunity` space → **Builds** → repository settings | The connection: repository `troychaplin/wpcommunity`, production branch `main`, auto-deploy for production and previews |
| `package.json` → `deploy` script | `--space wpcommunity`, for manual publishes |

Check the connection from the project folder:

```bash
sf git inspect --space wpcommunity
```

`.spacefast/` holds local CLI state and stays gitignored. The connection lives
on the space, not in the repository.

### Package manager

The project uses pnpm, and the version is pinned in `package.json` →
`packageManager`. Spacefast sees `pnpm-lock.yaml`, enables Corepack, and
Corepack installs the pinned pnpm. CI's `pnpm/action-setup` reads the same
field. Both install with `--frozen-lockfile`, which fails if `pnpm-lock.yaml`
doesn't match `package.json`. That's intended: the build uses exactly the
versions that were committed.

pnpm 12 adds two install-time checks, both configured in `pnpm-workspace.yaml`:

- **Minimum release age.** pnpm refuses packages published less than a day ago,
  to guard against a freshly compromised release. `@troychaplin/*` packages are
  exempt (`minimumReleaseAgeExclude`), so a new `@troychaplin/community-ui`
  version can be used immediately. Third-party packages still wait.
- **Build scripts.** An install fails if any dependency has a build script that
  hasn't been explicitly allowed or denied. `allowBuilds` records each decision.
  `sharp` and `unrs-resolver` are denied because both ship prebuilt binaries.
  When a new dependency trips this check, run `pnpm approve-builds` and commit
  the updated `pnpm-workspace.yaml`.

## One-time setup

All five steps are done (December 2026). They're kept for reference, for
example to rebuild the setup on a new space.

### 1. Install the CLI and log in

```bash
npm install -g spacefast
```

```bash
sf login
```

The CLI needs Node 22.19 or newer. It's installed under whichever Node version
was active, so after switching Node with nvm, `sf` may be missing until you run
`nvm use` in the project folder.

### 2. Create the space (done)

The space was created by the first manual publish:

```bash
pnpm build && sf publish ./out --prebuilt --spa false --name "WP Community" --slug wpcommunity
```

Spaces are private by default. Spacefast rejects chosen slugs that contain
`wordpress`. Don't run this command again: it would create another space.

### 3. Give the Spacefast app access to the repo

The Spacefast GitHub app is installed on the `troychaplin` GitHub account, but
only for the repositories picked when it was installed. Add this one:

1. On GitHub, go to **Settings → Applications → Installed GitHub Apps →
   Spacefast → Configure**
   (<https://github.com/settings/installations/159369610>).
2. Under **Repository access**, add `troychaplin/wpcommunity` and save.

Check that Spacefast can see it:

```bash
sf git github repos 159369610 --team troychaplin
```

### 4. Connect the repository

```bash
sf git connect --space wpcommunity --provider github --repository troychaplin/wpcommunity --production-branch main
```

From then on every push builds. The first push after connecting failed with
`repository_sync_failed`, because Spacefast hadn't copied the repository yet. A
retry of that build worked (see the troubleshooting table in
[releasing.md](releasing.md)). To build `main` straight away without pushing:

```bash
sf git build --space wpcommunity --ref main --target production
```

### 5. Connect the domain

A domain can serve only one space: if `sf domains add` or `sf domains check`
asks to **move** the domain from its current space, it's already attached
elsewhere. Run `sf domains ls --space wpcommunity` to confirm before you answer.

```bash
sf domains add wpcommunity.ca --space wpcommunity --role primary
```

The command prints the DNS records to create at your DNS host: a `TXT`
verification record plus `A` and `AAAA` records, for both the apex and `www`.
Copy the exact values from the output.

- **Delete any existing `A`/`AAAA` records** for `wpcommunity.ca` and `www`
  first. A leftover record from a previous host blocks verification.
- Spacefast only uses `A`, `AAAA` and `TXT`. There is no CNAME/ALIAS option.

Spacefast checks DNS on its own every 30 seconds or so for the first ten
minutes. To check sooner:

```bash
sf domains check wpcommunity.ca --space wpcommunity
```

Once the domain is `verified` and SSL is `active`, `wpcommunity.ca` becomes
the space's live URL. `www.wpcommunity.ca` redirects to it with a 308, and you
don't have to set that redirect up.

If something is stuck:

```bash
sf domains diagnostics wpcommunity.ca --space wpcommunity
```

## Manual publish (escape hatch)

`pnpm run deploy` builds on your machine and publishes `out/` to the same space
with your `sf login` session, skipping git entirely. Keep it for emergencies,
such as Spacefast's builder being down. The next push to `main` replaces it.
Use `pnpm run deploy`, not `pnpm deploy`, which is a built-in pnpm command.

Don't publish with a bare `sf publish ./out` and no `--space`: that creates a
new space named `out`.

## Reference

- [Publish from Git](https://spacefast.com/docs/git)
- [Build settings](https://spacefast.com/docs/build-settings) and
  [Frameworks and builds](https://spacefast.com/docs/guides/frameworks)
- [Next.js on Spacefast](https://spacefast.com/docs/guides/next)
- [Project configuration (`sf.jsonc`)](https://spacefast.com/docs/config-file)
- [Domains](https://spacefast.com/docs/domains)
- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
