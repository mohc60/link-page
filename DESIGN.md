# Link page: design

*Last updated: Dec 13, 2026 · Stack decided Dec 13, 2026*

## Goal

A personal link page: one public page with a name, a short bio and a list of link
buttons, plus a private page for managing the links. It is a portfolio project in
TypeScript, built to learn modern web development by writing every line.

- **Who uses it:** the owner, and anyone who opens the public page (visitors).
- **Done means:** it is live at a public URL, the code is on GitHub with a README,
  the checks pass on a clean clone, and every file can be explained.

## Jobs

The real workflows, ranked by how often they happen. The top job gets the fewest taps.

| # | Job | Who | How often | Situation |
|---|---|---|---|---|
| 1 | Open the page and tap through to a destination | a visitor | many times a day | on a phone, arriving from a bio link on social |
| 2 | Add a link when something new is published | the owner | ~weekly | at a desk or on a phone |
| 3 | Fix a typo or a dead URL | the owner | occasionally | wherever they noticed it |
| 4 | Change the display name or bio | the owner | rarely | at a desk |
| 5 | Remove a link that is no longer relevant | the owner | rarely | at a desk |

Job 1 is the whole point of the product and happens far more than the rest. It must be
fast, work on a phone, and need no interaction beyond one tap.

## Objects

**Spine:** Profile. Everything hangs off it.

| Entity | Belongs to | Has many | Detail route |
|---|---|---|---|
| Profile | — (exactly one row in v1) | Links | `/` |
| Link | Profile | — | — (no detail page; links are edited in a list) |

**Profile**

| Field | Type | Notes |
|---|---|---|
| `id` | `number` | database-assigned |
| `displayName` | `string` | 1–60 chars |
| `bio` | `string` | 0–160 chars |

**Link**

| Field | Type | Notes |
|---|---|---|
| `id` | `number` | database-assigned |
| `title` | `string` | 1–80 chars |
| `url` | `string` | must parse as a URL with an `http:` or `https:` scheme |
| `position` | `number` | sort order; v1 writes it but has no reorder UI |
| `createdAt` | `Date` | set by the database |

`position` is in the schema from day one because adding a column later means a
migration and a backfill, while carrying an unused one costs nothing.

## Screens

| Screen | Route | Shows | Actions | Reached from |
|---|---|---|---|---|
| Public page | `/` | display name, bio, link buttons | tap a link (opens in a new tab) | the URL itself |
| Editor | `/edit` | the links as rows, plus a form | add, edit, delete a link; edit name and bio | typed directly; not linked from `/` |

```mermaid
flowchart LR
  Visitor -->|opens the URL| Public["/ public page"]
  Public -->|taps a link| External[external site]
  Owner -->|types /edit| Editor["/edit"]
  Editor -->|add / edit / delete| Editor
```

The editor is deliberately not linked from the public page. A visitor should never
find it, and the owner knows the address.

## Tap walks

Counted from a cold start, phone in one hand.

**Job 1 — open the page and tap through: 1 tap.**
1. Open the URL → public page
2. Tap a link button → the destination opens in a new tab

**Job 2 — add a link: 3 taps plus typing.**
1. Open `/edit` → editor
2. Tap the title field → type the title
3. Tap the URL field → type the URL
4. Tap **Add link** → the row appears in the list

**Jobs 3 and 5 — edit or delete a link: 2–3 taps.**
1. Open `/edit` → editor
2. Tap **Edit** on the row → the row becomes editable → change it → tap **Save**
3. Or tap **Delete** → confirm → the row goes

## API

JSON in, JSON out. The frontend talks to the backend only through these endpoints.

| Method | Path | Body | Returns |
|---|---|---|---|
| `GET` | `/api/profile` | — | the profile |
| `PUT` | `/api/profile` | `{ displayName, bio }` | the updated profile |
| `GET` | `/api/links` | — | the links, ordered by `position` |
| `POST` | `/api/links` | `{ title, url }` | the new link, with its id (201) |
| `PUT` | `/api/links/:id` | `{ title, url }` | the updated link |
| `DELETE` | `/api/links/:id` | — | nothing (204) |

**Rules**

- Every request body is parsed with a Zod schema at the edge of the handler. A body
  that fails the schema is refused with **400** and a list of what was wrong.
- A `url` is accepted only if it parses as a URL **and** its scheme is `http:` or
  `https:`. This is a security rule, not a tidiness one: React will happily render a
  `javascript:` URL into an `href`, and the browser will run it.
- An `id` that does not exist gets **404**.
- The four write endpoints require a shared-secret header (see below). Reads are open.
- Every response body has a type, and that type is shared with the frontend.

### Protecting the editor in v1

Everything is built and run locally, so nothing is exposed until the deploy step. But
the moment it is deployed, an unprotected `/edit` lets anyone on the internet rewrite
the page, and v1 has no accounts. The stopgap is a single password in an environment
variable, checked by a middleware on the four write endpoints; the editor asks for it
once and stores it for the session. A wrong or missing secret gets **401**.

It is built with the write endpoints rather than bolted on at deploy time, because a
middleware added to finished routes at the last minute is how one gets missed.

This is not authentication and does not pretend to be. It stops drive-by edits, and it
is a good first middleware to write. Real accounts are in Later.

## Tech stack

TypeScript on both sides. One language, one toolchain, and one set of types shared
end to end, so the API contract cannot drift from what the frontend expects.

```mermaid
flowchart LR
  subgraph Browser
    UI["React 19 + Vite<br/>public page, editor"]
  end
  subgraph Server
    API["Express 5 + TypeScript<br/>routes → services → data"]
  end
  DB[("PostgreSQL")]

  UI -->|"JSON over HTTP"| API
  API -->|"SQL via Prisma"| DB
```

| Part | Choice | Why |
|---|---|---|
| Frontend | React 19, Vite, TypeScript, React Router | the most common entry-level front end; Vite is the current build tool |
| Styling | plain CSS, one stylesheet per component | no framework to learn alongside everything else |
| Backend | Node 22, Express 5, TypeScript | Express is in more job postings than any other Node framework, and its middleware model transfers everywhere |
| Validation | Zod | one schema gives both the runtime check and the static type |
| Database | PostgreSQL | SQL is on nearly every posting; SQLite would not teach it |
| Database access | Prisma | real migrations, strong types, the most-seen ORM in Node postings |

**Use Express 5, not Express 4.** Many tutorials still teach 4 and the differences
bite: in 5 a rejected promise from an async handler reaches the error middleware
(in 4 the request just hangs), `req.query` is a getter, `res.send(status)` is gone,
and route patterns changed. If a tutorial's code does not work, check its version
first.

## Project layout

```
link-page/
  frontend/      React + Vite
  backend/       Express API
  shared/        types used by both sides
  docker-compose.yml   Postgres for local development
  .env.example   every variable the app needs, with dummy values — committed
  .env           the real values — never committed
  .gitignore
  README.md
```

### Secrets

`.env` holds the database password and the editor's shared secret, and later anything
else that must not be public. Two rules:

- **`.gitignore` comes before the first secret, not after.** Confirm it works with
  `git check-ignore -v .env` *before* writing a real value into the file. A secret
  committed once is in the history forever, and rotating it is the only real fix.
- **`.env.example` is committed and kept in step with `.env`.** Same variable names,
  dummy values, no real ones. Adding a variable to `.env` without adding it to
  `.env.example` is the single most common way a project stops working for everyone
  except its author.

`shared/` holds the `Profile` and `Link` types and the Zod schemas. Both sides import
from it, so a field renamed in one place fails to compile in the other.

## Local development

```bash
docker compose up -d          # Postgres on 127.0.0.1:5432
cd backend  && npm run dev    # API on 127.0.0.1:3000
cd frontend && npm run dev    # app on 127.0.0.1:5173
```

Vite proxies `/api` to the backend, so the browser only ever talks to one origin and
**no CORS configuration is needed locally.**

Publish container ports as `127.0.0.1:5432:5432`, not `5432:5432`. A bare publish can
listen on every interface and expose the database to the whole network.

## Deployment

Self-hosted, on the developer's own box. Nothing managed, nothing rented per month
beyond the machine itself.

```
EC2 instance
 ├── postgres      docker network only — no published port, ever
 ├── api           Express, reaches postgres by service name
 └── cloudflared   outbound tunnel → api.<domain>
```

The frontend is a static build on **Cloudflare Pages**. The API is reached through a
**Cloudflare Tunnel**, which dials out from the box, so the instance needs no inbound
80 or 443 and no public database port. The security group allows SSH and nothing else.

**Postgres is never reachable from the internet.** Not through a published port, not
through a security-group rule "just for testing". It speaks to the API over the
compose network and to nothing else.

**Backups are now the owner's problem**, which is the most valuable thing self-hosting
teaches. A `pg_dump` on a timer, written off the box to object storage, and — the half
everyone skips — one real restore into a scratch database to prove the dump works. An
untested backup is a hypothesis, not a backup.

**Set a budget and a billing alarm before launching anything.** Flat-rate hosts cannot
surprise you; AWS can.

Out of scope for v1: CI/CD, monitoring, a staging environment, container orchestration.
The deploy is `git pull` and `docker compose up -d --build` in a short script.

## Quality gate

One command, passing on a clean clone, before anything is called done:

```bash
npm run check    # typecheck → lint → format check → test → build, both sides
```

Tools: TypeScript in `strict` mode, ESLint, Prettier. Set this up in step 1, while
there is nothing to fix. Retrofitting it onto a finished project is miserable and
usually does not happen.

## Tests

Two groups, split by what they are allowed to touch.

| Group | Touches | Runs |
|---|---|---|
| **unit** | memory and the app in-process; **no network, no database** | every commit, part of `npm run check`, under 30 seconds |
| **integration** | a test Postgres database | before a deploy |

The integration fixtures read a separate `TEST_DATABASE_URL`, and the run fails
immediately if it is equal to `DATABASE_URL`. A test suite that can wipe the real
database will eventually wipe the real database.

What is worth testing here: every validation rule (an empty title, a `javascript:`
URL, a missing field), the 404 path, the 401 path, and one happy path per endpoint.

## Build steps

One step per session, each ending with something that runs. Everything is built and
run **locally** through step 6; the deploy is step 7, once the app is finished and
worth looking at.

1. **Setup.** Create the repo. Both folders, TypeScript strict, ESLint, Prettier,
   `npm run check`. A `GET /api/health` and a page that calls it. A README saying what
   this is and how to run it, a `.gitignore`, and a `.env.example`.
   *Done when:* both dev servers run and the page reports the API is reachable.
2. **Database.** Postgres in Docker, published on `127.0.0.1` only. Prisma schema for
   `Profile` and `Link`, first migration, a seed that inserts one profile.
   *Done when:* `prisma migrate dev` runs clean and the seeded row is queryable.
3. **Read API.** `GET /api/profile` and `GET /api/links`, with their shared types and
   unit tests.
   *Done when:* both endpoints return seeded data and the tests pass.
4. **Write API.** `POST`, `PUT`, `DELETE`, the Zod schemas, the URL scheme check, the
   404s, and the shared-secret middleware with its 401. Tests for each rule.
   *Done when:* every endpoint behaves, including the refusals.
5. **Editor.** `/edit`: the list, the add form, inline edit, delete with a
   confirmation, and the name and bio form.
   *Done when:* links and profile can be managed entirely through the UI.
6. **Public page.** Fetch the profile and links, render the buttons, `target="_blank"`
   and `rel="noopener"`. Check it at 390×844 with no horizontal scroll.
   *Done when:* all five v1 features work end to end on `localhost`.
7. **Deploy.** The box, the compose stack, the tunnel, the Pages project, the backup
   job and one restore test.
   *Done when:* a stranger can open the public URL on their phone and tap a link.
8. **Finish.** Screenshots into the README, a read-through of the whole thing, and
   the project onto the Projects section of the résumé.

**The README is written in step 1 and maintained from then on.** Any step that adds
something a person must install, configure or set as an environment variable updates
the README in that same commit. A README written from memory at the end is written by
the one person who has forgotten which parts were confusing, and it is the first thing
to be dropped when a project runs out of steam. Only the screenshots wait for the end,
because they need a finished UI.

**The fresh-clone check.** Not an automated test — a manual one. Clone the repo into a
new empty directory and follow the README literally, filling in nothing from memory:

```bash
git clone <url> /tmp/fresh-check && cd /tmp/fresh-check
# then do exactly what the README says, and nothing else
```

It catches the setup that lives on your machine but not in your instructions: a `.env`
written by hand and never documented, a database already migrated, a seed already run,
a package installed globally for some other project, a Docker volume still holding
data. None of it is visible from inside the project, and all of it stops the next
person cold. A maintained `.env.example` is what fixes the most common instance of it.

Do this once around step 3, when the setup first becomes non-trivial, and again before
calling v1 done. Having someone else do it is the strongest version of the check,
because they cannot unconsciously fill in a missing step.

Step 7 is the one that gets skipped when a project runs out of steam, and an
undeployed project is much harder to show. It is in the definition of done for that
reason: a link page nobody can open is not finished.

## Definition of done

v1 is finished when all of these are true. Not four of five.

- [ ] A visitor can open a public URL and tap through to a destination
- [ ] The owner can add, edit and delete links, and edit the name and bio
- [ ] It works at 390×844 with no horizontal scroll
- [ ] `npm run check` passes on a fresh `git clone`
- [ ] The README explains what it is, shows screenshots, and says how to run it
- [ ] A fresh clone runs from the README alone (see the fresh-clone check below)
- [ ] A backup has been restored into a scratch database at least once, successfully

## Later

Add one at a time, and only after v1 is finished and deployed.

| Version | Feature | What it teaches |
|---|---|---|
| 2 | Reorder links (drag or up/down, writing `position`) | updating several rows in one transaction |
| 2 | Click count per link | a write endpoint on the public path, and rate limiting it |
| 2 | Show or hide a link without deleting it | a boolean through the whole stack |
| 2 | Profile picture | file upload, image resizing, object storage |
| 3 | Real accounts; each user gets `/u/:handle` | sessions, password hashing, authorisation |
| 3 | Server-side rendering for the public page | why a shared link previews blank today |
| 3 | Themes | CSS custom properties, saved settings |

Server-side rendering is listed deliberately late. The public page will render blank in
a Slack or iMessage preview, because a single-page app ships an empty HTML shell and
fills it in with JavaScript that a link unfurler does not run. Meeting that problem
first, and then reaching for the tool that solves it, is worth more than starting
inside a framework that hides it.

## Decisions

| Date | Decision | Why |
|---|---|---|
| 2026-12-13 | TypeScript on both sides, not Java or Python | one language to learn, shared types, and the largest entry-level job market |
| 2026-12-13 | Express over Fastify | more tutorials and answers when stuck, and far more job postings; Fastify is the better framework but the worse first one |
| 2026-12-13 | Prisma over raw SQL | finishing matters more than purity at this stage; read the SQL Prisma logs to learn what it is doing |
| 2026-12-13 | PostgreSQL from step 2, not SQLite or an in-memory store | SQL is the transferable skill, and "it loses my data on restart" is a bad first impression |
| 2026-12-13 | Build locally; deploy at step 7, after the app works | infrastructure before any TypeScript is a poor first experience, and every step is testable on `localhost`. The risk this accepts is that an undeployed project never ships, which the definition of done exists to catch |
| 2026-12-13 | Self-hosted on the developer's own AWS account, not a managed platform | always-on, so no free-tier cold start on the public page; EC2, VPC, security groups and IAM are on far more job postings than any PaaS; and backups and Linux are real skills most juniors lack |
| 2026-12-13 | Cloudflare Pages for the frontend, Cloudflare Tunnel for the API | one vendor for everything public, and the tunnel means no inbound ports and no exposed database |
| 2026-12-13 | Express and Prisma kept, rather than moving to Workers | a self-hosted always-on box removes the cold-start problem that was the only real argument for an edge runtime |
| 2026-12-13 | Singleton `/api/profile`, not `/api/profiles/:handle` | v1 has no users; the multi-user route arrives with real accounts in v3 |
| 2026-12-13 | A shared secret on writes in v1, not accounts | the app is public from step 1 and cannot have an open editor; real auth is a v3 feature, not a v1 prerequisite |

## Open questions

- [ ] Project name, for the repo and the page title
- [ ] The domain, and which account registers it
- [ ] Instance size, and what the bill looks like once any free-tier window closes
