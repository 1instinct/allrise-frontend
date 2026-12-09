# CI/CD

Merging a PR into `main` tests the site and deploys it to Heroku. Nothing deploys until the
secret and variable below exist; until then the deploy job fails early with a message naming what is missing.

## Audit (before this change)

| Item                                      | Finding                                                                                                                                                                                                     |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub repo / default branch              | `1instinct/allrise-frontend`, `main`                                                                                                                                                                        |
| GitHub workflows                          | none (`.github/` held only `copilot-instructions.md`)                                                                                                                                                       |
| Other CI                                  | none (no CircleCI, GitLab or Heroku CI config)                                                                                                                                                              |
| Stack                                     | Next.js 13.1.1, React 18, TypeScript 4.9, Yarn 1, Node >= 18                                                                                                                                                |
| Test command                              | no unit tests; `tsc --noEmit`, `eslint .`, `prettier --check` and `yarn build` all pass on `main` today                                                                                                     |
| Heroku                                    | app `allrise-frontend-prod` (team `instincts`, stack `heroku-22`, buildpacks `heroku-buildpack-nodejs` + `heroku/nodejs`), web dyno `npm start`, pipeline `allrise-frontend` with a single production stage |
| Heroku config vars                        | 60+ `NEXT_PUBLIC_*` names (site, tracking, Spree, Mailchimp, GoHighLevel, Mux, Kontent). Names only were read; values were not.                                                                             |
| How it deployed                           | `git push` of the branch to the `prod` remote (`https://git.heroku.com/allrise-frontend-prod.git`). Recent releases read `Deploy c4a15edc`, which is the tip of `main`.                                     |
| Vercel                                    | no `vercel.json`, no `.vercel/`, no project link: not used                                                                                                                                                  |
| Dockerfile / Dockerfile.warp / `k8-*.yml` | present for local and Kubernetes use; Heroku does not use them (no `heroku.yml`)                                                                                                                            |
| Release phase                             | none in `Procfile` (`web: npm start`)                                                                                                                                                                       |

## What runs now

| Workflow                       | Trigger                                   | What it does                                                                 |
| ------------------------------ | ----------------------------------------- | ---------------------------------------------------------------------------- |
| `.github/workflows/ci.yml`     | pull request, and called by `deploy.yml`  | install, `tsc`, `eslint`, `prettier --check`, `yarn build` (placeholder env) |
| `.github/workflows/deploy.yml` | push to `main` (docs-only pushes ignored) | tests, then pushes the merged commit to Heroku (`environment: production`)   |

## Owner checklist (nothing here was created by this change)

1. Repository secret `HEROKU_API_KEY` (a Heroku API token, e.g. from `heroku authorizations:create`, with access to the app).
1. Repository variable `HEROKU_APP_PRODUCTION` = `allrise-frontend-prod`.
1. Environment `production` (Settings > Environments). Add required reviewers to gate deploys.
1. Branch protection on `main`: require the `CI / Typecheck, lint, format, build` check.
1. Keep the Heroku config vars as they are; the build reads them on Heroku.

## Rulings

1. Deploy method matches today: buildpack `git push` to Heroku, not a container deploy. `HEROKU_API_KEY` is written to `~/.netrc` on the runner so it never appears on a command line.
1. No `--force`. If someone deployed another branch straight to Heroku, the push is rejected as non-fast-forward and the job fails. One-time fix by the owner after checking what is live: `git push prod main:main --force`.
1. Only a `production` environment exists because there is only a production Heroku app. Add a staging app, then a `staging` job, if wanted.
1. The CI build uses placeholder `NEXT_PUBLIC_SPREE_API_URL` and `NEXT_PUBLIC_SITE_URL`; the real values stay in Heroku. The build passes with them.
1. No migrations or release-phase steps exist in this repo and none were added.
1. Security: `package.json` (`generate-models` script) contains a committed Kontent management API key. Rotate it and read it from an env var. This change does not touch it.

## Rollback

1. Heroku: `heroku releases -a allrise-frontend-prod`, then `heroku rollback vNNN -a allrise-frontend-prod`. This is instant and does not need CI.
1. Git: revert the PR on `main`; the revert deploys through the same pipeline.
