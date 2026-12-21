# Deployment

The site will be hosted on [Spacefast](https://spacefast.com) and served at
`wpcommunity.ca`. Production only changes when a version tag (`v*`) is pushed
to GitHub. Pushes to `main` or any other branch deploy nothing.

> **Setup in progress.** The site's space is `wpcommunity` on the `troychaplin`
> team, live at <https://wpcommunity.space.fast/>. It was created by a manual
> publish. Tag releases fail at the publish step until the `SPACEFAST_TOKEN`
> secret exists ([steps 3 and 4](#3-create-the-ci-token)), and the domain
> isn't connected yet ([step 5](#5-connect-the-domain)).

To cut a release, see [releasing.md](releasing.md).

## How it works

```text
git push --follow-tags (v1.4.0)
        │
        ▼
GitHub Actions — .github/workflows/release.yml
  pnpm install --frozen-lockfile → pnpm lint → pnpm build → npm i -g spacefast
        │
        ▼
sf publish ./out --space wpcommunity --prebuilt --spa false   (auth: SPACEFAST_TOKEN)
        │
        ▼
Spacefast space for wpcommunity.ca
  new immutable version (v1, v2, …) → promoted to the live channel
        │
        ▼
https://wpcommunity.ca
```

1. Pushing a `v*` tag starts the **Release** workflow.
2. The workflow installs dependencies, lints, and runs `pnpm build`. That runs
   `next build`, which type-checks and writes the static export to `out/`
   (`output: "export"` in `next.config.ts`).
3. It installs the `sf` CLI and runs `sf publish` on `out/`. `--prebuilt` tells
   Spacefast to upload the folder as-is rather than build it again.
4. Spacefast stores the upload as a new **immutable version** and promotes it to
   live. `sf publish` waits until the version is live, so a failed publish fails
   the job.
5. The job summary lists the live URL, the Spacefast version (`v12`, …), and
   that version's permanent URL.
6. The workflow then creates a GitHub Release for the tag with auto-generated
   notes, unless one already exists.

When the CLI runs on GitHub Actions, it reads the commit SHA, tag, run URL, and
actor from the environment and records them on the version. Spacefast's version
history therefore shows which tag and which workflow run produced each deploy.

Pull requests run `.github/workflows/ci.yml` (lint, typecheck, build), which
publishes nothing.

### Why GitHub Actions and not Spacefast's GitHub connection

Spacefast can connect to a GitHub repository directly (`sf git connect`), but
that connection deploys on **branch** pushes: every push to the production
branch goes live, and every other branch becomes a preview. It has no tag
trigger. Publishing from Actions on `push: tags` is the documented
[Publish from CI](https://spacefast.com/docs/ci) lane, and it gives us
release-only deploys.

If you do connect the repository later, turn **Auto production** and **Auto
previews** off, or branch pushes will deploy alongside tags. Check with:

```bash
sf git ls --space wpcommunity
```

### Static export, no SPA fallback

`next build` writes one HTML file per page (`index.html`, `groups/ottawa.html`, …)
plus `404.html`. `--spa false` keeps Spacefast's single-page-app fallback off,
so an unknown URL gets the 404 page and status instead of the homepage. It's
passed explicitly in both the workflow and the `deploy` script.

Because there's no server, Next.js features that need one aren't available:
request-time route handlers, cookies and headers, rewrites and redirects in
`next.config.ts`, and image optimization (`images.unoptimized` is on).

## Configuration

| Where | Name | Value |
| --- | --- | --- |
| GitHub → Settings → Secrets and variables → Actions → **Secrets** | `SPACEFAST_TOKEN` | A Spacefast deploy token (`sfm_…`) for the `wpcommunity` space, with live access |
| `.github/workflows/release.yml` | `--space wpcommunity` | The target space, hard-coded in the publish step |
| `package.json` → `deploy` script | `--space wpcommunity` | The same space, for manual publishes |

The space is written into the workflow rather than read from a variable because
a missing value doesn't fail: `sf publish` with no space creates a **new** space
named after the folder (`out`). If the space ever changes, edit the workflow,
the `deploy` script in `package.json`, and these docs.

Nothing Spacefast-specific is committed apart from the workflow. `.spacefast/`
(local CLI state) is gitignored.

### Package manager

The project uses pnpm, and the version is pinned in `package.json` →
`packageManager`. `pnpm/action-setup` reads that field, so CI and local use the
same pnpm. CI installs with `pnpm install --frozen-lockfile`, which fails if
`pnpm-lock.yaml` doesn't match `package.json`. That's intended: the build uses
exactly the versions that were committed. Only the `sf` CLI is installed with
npm (`npm i -g spacefast`), which installs a global tool and doesn't touch the
project's dependencies.

The pinned version is pnpm 12.
pnpm 12 adds two install-time checks, both configured in `pnpm-workspace.yaml`:

- **Minimum release age.** pnpm refuses packages published less than a day ago,
  to guard against a freshly compromised release. `@troychaplin/*` packages are
  exempt (`minimumReleaseAgeExclude`), so a new `@troychaplin/community-ui` version can be used
  immediately. Third-party packages still wait.
- **Build scripts.** An install fails if any dependency has a build script that
  hasn't been explicitly allowed or denied. `allowBuilds` records each decision.
  `sharp` and `unrs-resolver` are denied because both ship prebuilt binaries.
  When a new dependency trips this check, run `pnpm approve-builds` and commit
  the updated `pnpm-workspace.yaml`.

## One-time setup

Steps 1 and 2 are done. Steps 3 to 5 aren't yet.

### 1. Install the CLI and log in

```bash
npm install -g spacefast
```

```bash
sf login
```

### 2. Create the space (done)

The space was created by the first manual publish:

```bash
pnpm build && sf publish ./out --prebuilt --spa false --name "WP Community" --slug wpcommunity
```

Spaces are private by default. Spacefast rejects chosen slugs that contain
`wordpress`. The slug is written into the workflow and the `deploy` script.
Check it with `sf spaces ls`. Don't run this command again: it would create
another space.

### 3. Create the CI token

Use a deploy token scoped to this one space. A team API key would also work, but
it can publish to every space on the team, including other sites.

```bash
sf deploy-tokens create --name github-release --space wpcommunity --live
```

`--live` lets it publish to the live channel as well as previews, which a
release needs. The `sfm_…` token prints **once**. Paste it straight into the
GitHub secret below and don't save it anywhere else.

### 4. Add the GitHub secret

In the repository, go to **Settings → Secrets and variables → Actions → Secrets**
→ New repository secret → `SPACEFAST_TOKEN` = the `sfm_…` token. Or, from the
project folder:

```bash
gh secret set SPACEFAST_TOKEN
```

It asks you to paste the token, hides it as you paste, and keeps it out of your
shell history. To do steps 3 and 4 in one go without the token ever appearing on
screen:

```bash
sf deploy-tokens create --name github-release --space wpcommunity --live --show-secret --json | jq -r .data.token | gh secret set SPACEFAST_TOKEN
```

That's the only GitHub setting needed. The workflow reads `secrets.*` and
`vars.*` separately, so a value saved under the wrong tab arrives empty. To
replace the token later, see `sf deploy-tokens rotate`.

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

### 6. Ship the first release

Follow [releasing.md](releasing.md).

## Manual publish (escape hatch)

`pnpm run deploy` builds locally and publishes `out/` to the same space from
your machine, using your `sf login` session. It bypasses tags and CI, so keep it
for emergencies. The normal path is a tag. Use `pnpm run deploy`, not
`pnpm deploy`, which is a built-in pnpm command.

Don't publish with a bare `sf publish ./out` and no `--space`: that creates a
new space (see Configuration above).

## Reference

- [Publish from CI](https://spacefast.com/docs/ci)
- [sf publish](https://spacefast.com/docs/cli/publish)
- [API keys and tokens](https://spacefast.com/docs/api-keys) (deploy tokens are near the end)
- [Domains](https://spacefast.com/docs/domains)
- [Git and GitHub connections](https://spacefast.com/docs/git)
- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
