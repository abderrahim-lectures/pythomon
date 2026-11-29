# GitHub Hosting

Pythomon is a static Vite site served by GitHub Pages; no application server
runs. This guide covers repository setup, the `/pythomon/` base path, the
Pages workflow, settings, custom domains, caching, secrets, the player's AI key
route, CORS, static limits, troubleshooting and deployment.

Status: repository setup, workflow, base path, AI settings, multiplayer and the
curriculum maps are Current.

## 1. Repository and Pages setup (Current)

The repository is `abderrahim-lectures/pythomon`; the site URL is
https://abderrahim-lectures.github.io/pythomon/. Pages needs a public
repository or a paid plan.

Set up once: push with `main` as the default branch; in Settings > Pages set
Source to **GitHub Actions** ("Deploy from a branch" would serve the
repository root and skip the Vite build); push to `main` or run the `pages`
workflow; read the deploy job's URL.

## 2. The `/pythomon/` base path (Decision)

`vite.config.js` sets `base: process.env.VITE_BASE || '/'`. A project site is
served under `/pythomon/`, so the build command is:

```sh
VITE_BASE=/pythomon/ npm run build
```

Without the variable, the HTML loads but `/assets/...` requests go to the
domain root and return 404, leaving a blank page. To check the Pages layout
locally, set the variable for both commands:

```sh
VITE_BASE=/pythomon/ npm run build
VITE_BASE=/pythomon/ npm run preview
```

Update the build step in [pages.yml](../.github/workflows/pages.yml) and local
commands if the repository is renamed. A custom domain serves the site at its
root and uses `VITE_BASE=/`.

## 3. The `pages.yml` workflow (Current)

[pages.yml](../.github/workflows/pages.yml) runs on every push to `main` and
on `workflow_dispatch`. The **build** job checks out the code, installs Node
22 with the npm cache, runs `npm ci`, builds with `VITE_BASE=/pythomon/ npm
run build`, and uploads `dist/` with `actions/upload-pages-artifact@v3`. The
**deploy** job waits, uses the `github-pages` environment, and publishes with
`actions/deploy-pages@v4`.

The workflow declares `permissions: contents: read, pages: write,
id-token: write`. The `concurrency` group `pages` cancels an older run when a
newer commit arrives. The only credential is the ephemeral `GITHUB_TOKEN`; no
repository secret is used.

## 4. Repository settings (Current)

- **Pages**: Source is **GitHub Actions**; no `gh-pages` branch.
- **Actions**: Actions must be enabled; the workflow's `permissions` block
  limits its token.
- **Environments**: `github-pages` approval rules delay each deployment.
- **Branches**: only `main` deploys.
- **History**: re-running an older successful run redeploys that older commit.

No `CNAME` file is used with Actions deployments; a custom domain is set in
Settings > Pages.

## 5. Custom domain and HTTPS (Decision)

The project keeps the default `github.io` address; a custom domain is
optional. To add one, enter it in Settings > Pages > Custom domain. For an
apex domain, point its A and AAAA records at GitHub Pages; for a subdomain,
add a CNAME record aimed at `abderrahim-lectures.github.io`. Wait for DNS and
the certificate (up to 24 hours), then enable **Enforce HTTPS**.

A custom domain serves at the root, so rebuild with `VITE_BASE=/`. HTTPS also
matters for the AI challenger: an HTTPS page cannot call an HTTP endpoint.

## 6. Cache behavior (Current)

Vite writes content-hashed bundles such as `assets/index-DGZWK4ZZ.js`, so a
new build gets new names and the new `index.html` points at them. Files copied
from `public/` keep their names: `py-worker.js` and everything under
`assets/`.

GitHub Pages sets a short cache lifetime, commonly ten minutes, and does not
allow a repository to set `Cache-Control` headers. A changed sprite with an
unchanged filename can stay cached. `src/art.js` fetches each sprite
`index.json` with `cache: 'no-store'`; the images use normal browser caching.

No service worker is registered. A reload picks up new HTML after the
cache expires; a hard reload (Ctrl+Shift+R) forces it. Pyodide 0.26.4 loads
from `https://cdn.jsdelivr.net/pyodide/v0.26.4/full/`, a stable versioned URL
that needs network access on first load.

## 7. No repository secrets (Decision)

The site has no server and nowhere to hide a secret:

- Do not add an AI provider key, or any API key, as a repository or Actions
  secret. The workflow cannot pass a secret to one visitor's browser.
- Do not put a key in a `VITE_*` variable; Vite inlines those values into the
  public bundle.
- Keep `.env` and `.env.*` out of git; `.gitignore` already excludes them.
- Enable secret scanning and push protection.
- If a key is committed, revoke it at the provider that issued it; deleting the
  commit does not remove it from clones or caches.

The player's key lives in their browser and goes directly to the endpoint they
chose. See [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md).

## 8. The player key flow (Current)

GitHub Pages serves files and never sees the key. A player supplies their own
endpoint, key and model; the browser sends the key directly to that endpoint.
No repository secret and no production proxy are involved. The static question
bank remains the fallback.

The protocol, storage key, request validation and failure table are owned by
[AI.md](AI.md); key handling and the same-origin caveat are owned by
[PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md). Hosting consequences:

- A production build without a stored key has no live model; the default
  OpenRouter profile stays disabled until a key is entered.
- A build with `VITE_AI_ENDPOINT` can point at a default endpoint; never commit
  a real key in that variable.
- There is no production proxy and no dev proxy in `vite.config.js`; the
  browser calls the configured endpoint directly.

The AI settings modal is available in the static build: AI SETTINGS on the
title menu and AI KEY in the pause menu collect the endpoint, key and model.
The browser console remains a development shortcut:

```js
PM.ai.configure({ endpoint: 'https://api.example.com/v1', key: '...', model: '...' })
```

Do not paste a real key into a shared console, screenshot or bug report.
`PM.ai.status()` reports `enabled`, `endpoint`, `model`, `hasKey`, `bank`,
`cache`, `blockedUntil` and `error` without printing the key.

## 9. CORS re-check (Current)

Every provider sets its own CORS policy. Before a workshop, check the preflight
for the endpoint you intend to use:

```sh
curl -i -X OPTIONS https://api.example.com/v1/chat/completions \
  -H 'Origin: https://abderrahim-lectures.github.io' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: authorization,content-type'
```

When the preflight fails, the key is missing or the provider rate-limits the
model, the game still runs on the static question bank.

## 10. Static-hosting limits (Decision)

- **No server-side key or proxy.** The browser calls the configured endpoint
  directly. `vite.config.js` has no proxy. The default OpenRouter profile stays
  disabled until a key is present; the Pages workflow has no `.env`, so it does
  not publish one.
- **No authoritative multiplayer.** Hotseat, full versus, asynchronous seeded
  challenges and the browser-only Trystero rooms fit a static site. Server-based
  rooms are out of scope; the project does not deploy an application server.
- **No accounts, database or server analytics.** Saves are per browser.
- **Every visitor receives the same files**; there is no per-user content.
- **Deterministic play needs work.** `Math.random()` appears in `src/core.js`,
  `src/world.js`, `src/battle.js` and `src/pc.js`; a seeded RNG is required
  before seeded challenges or deterministic multiplayer.

## 11. Troubleshooting (Current)

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Blank page after deploy | Build lacked `VITE_BASE=/pythomon/` | Rebuild with the variable |
| 404 for `/assets/...` | Base path does not match serving path | Use the repository path, or `/` for a custom domain |
| Workflow does not deploy | Pages source is "Deploy from a branch" | Set Source to GitHub Actions |
| Deploy waits forever | `github-pages` needs approval | Approve it, or relax the rule |
| No certificate on a custom domain | DNS not propagated or wrong | Fix DNS, wait, enable HTTPS |
| Old sprite or script | Browser or Pages cache | Hard reload; rename the asset |
| AI challenger silent | No endpoint or key, CORS change, rate limit | Call `PM.ai.status()`; use the static bank |
| `npm ci` fails | Node version or lockfile mismatch | Use Node 22; commit the lockfile |
| Python will not start | Pyodide CDN blocked or offline | Allow `cdn.jsdelivr.net`; the static bank still works |

Local setup: [REPRODUCTION.md](REPRODUCTION.md).

## 12. Deployment checklist (Current)

Before merging:

- [ ] `npm ci` succeeds on Node 22.
- [ ] `npm test` and `npm run test:e2e` pass.
- [ ] `VITE_BASE=/pythomon/ npm run build` succeeds and `npm run preview`
      serves the game under `/pythomon/`.
- [ ] `grep -R "sk-or-" dist` finds no key material; no `.env` is tracked.
- [ ] With no endpoint, the game falls back to the static bank.

After the deploy:

- [ ] The `pages` workflow is green and printed a URL.
- [ ] The live URL loads without console errors; sprites, Pyodide and a
      battle work.
- [ ] A save survives a reload.
- [ ] A fresh browser profile has no endpoint, key or AI requests.
- [ ] HTTPS is active; a custom domain redirects to HTTPS with the right base.

Internals are in [ARCHITECTURE.md](ARCHITECTURE.md), AI client details in
[AI.md](AI.md), and security and privacy details in
[PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md).
