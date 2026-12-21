# Releasing

Shipping a change means getting it onto `main`. Spacefast builds every push to
`main` and publishes it live. How that's set up is covered in
[deployment.md](deployment.md).

## Ship a change

Work on a branch and open a pull request:

```bash
git switch -c my-change
```

```bash
git push -u origin my-change
```

The pull request gets two things:

- **CI** (lint, typecheck, build) from `.github/workflows/ci.yml`.
- **A Spacefast preview** of the branch at its own URL. The live site doesn't
  change. Spacefast can post the preview link as a comment on the pull request.

Merge it, and the merge commit on `main` builds and goes live, usually within a
few minutes. Pushing straight to `main` works too, but nothing checks lint
first.

Before pushing, run the same checks CI runs. That's quicker than waiting for a
failed check:

```bash
pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm build
```

### Version numbers and tags

Tags no longer deploy anything, and nothing needs them. `pnpm version patch`
still bumps `version` in `package.json` and creates a `v` tag if you want to
mark a milestone. Spacefast numbers its own versions (`v1`, `v2`, …)
separately from git tags.

## Watch a build

In the dashboard, open the `wpcommunity` space's **Builds** page. Each run shows
its commit, a live log, and the version it produced. From the CLI:

```bash
sf builds list --space wpcommunity
```

```bash
sf builds logs <bld_…> --follow
```

See what's live and what each version came from:

```bash
sf versions list --space wpcommunity
```

A build whose output is byte-identical to what's live succeeds without making a
new version. The dashboard shows **No changes. Reused v12.**

## Roll back

Each build is an immutable version, so rolling back restores an earlier build
without rebuilding it:

```bash
sf versions list --space wpcommunity
```

```bash
sf rollback v11 --space wpcommunity
```

The dashboard does the same from the space's version history.

A rollback changes what's live but leaves git alone, and the next push to
`main` goes live as usual. Revert the bad commit on `main` too, or the next push
brings it back.

## Pause or rebuild

Stop pushes to `main` from going live, for example during a migration:

```bash
sf git update --space wpcommunity --no-auto-deploy-production
```

Pushes are still recorded, but they queue no build. Use
`--auto-deploy-production` to turn it back on. `--no-auto-deploy-previews` does
the same for branch previews.

Rebuild `main` by hand, for example after a transient failure:

```bash
sf git build --space wpcommunity --ref main --target production
```

Or open the failed run on the **Builds** page and choose **Retry build**.

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| A push to `main` built nothing | Open **Builds → Repository events** in the dashboard. `ignored` means auto-deploy is off for that branch (`sf git inspect --space wpcommunity`). No event at all means GitHub didn't notify Spacefast: check the app still has access to the repo. |
| A build fails with `repository_sync_failed` before it starts | Spacefast couldn't fetch the commit from GitHub in time. The code isn't at fault. Retry that build: **Retry build** on the **Builds** page, or `sf builds retry <bld_…>`. Retry alone: running `sf git sync` as well queued a second build of an older commit, which raced the retry for live. |
| `ERR_PNPM_OUTDATED_LOCKFILE` / `Cannot install with "frozen-lockfile"` | `package.json` changed without updating `pnpm-lock.yaml`. Run `pnpm install`, then commit both files. |
| `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` | A third-party dependency version is less than a day old. Wait until it's a day old, or pin an older version. `@troychaplin/*` packages are already exempt. |
| `ERR_PNPM_IGNORED_BUILDS` | A new dependency has a build script nobody has reviewed. Run `pnpm approve-builds`, allow or deny it, and commit `pnpm-workspace.yaml`. |
| `npm ci` runs, or a `package-lock.json` reappears | Someone ran npm, and Spacefast picks the install command from the lockfile it finds. Delete `package-lock.json` and use pnpm. |
| The build passes locally but fails on Spacefast | Spacefast builds with Node 26, not the Node 22 in `.nvmrc`. Read the build log, then try the build locally under Node 26. |
| Unknown URLs show the homepage instead of a 404 | `fallback` was removed from `sf.jsonc`, or `404.html` is missing from `out/`. |
| Deep link like `/groups/ottawa` returns 404 | Check that `out/` contains `groups/ottawa.html` after `pnpm build`. Group pages are only built for slugs in `src/data/groups.json`. A page that uses a server-only feature is left out of a static export, and `next build` says why. |
| A meetup that has passed still shows as upcoming | "Upcoming" is worked out at build time, and the site only rebuilds on a push. Push, or rebuild `main` by hand (see above). |
| Domain not serving | `sf domains diagnostics wpcommunity.ca --space wpcommunity`. Usually a leftover `A` record or DNS hasn't propagated. |

CLI failures include a `code`, a `type` URL with recovery steps, and a
`requestId`. Quote the `requestId` when contacting Spacefast support.
