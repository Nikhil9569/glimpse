# ShowCase

A discovery platform for frontend projects with live cross-device responsive previews.

**[glimpse-nikhils-projects-221f2639.vercel.app](https://glimpse-nikhils-projects-221f2639.vercel.app)**

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-deployed-black?style=flat&logo=vercel)

---

## What it does

Developers submit their frontend projects with a GitHub link and a live demo URL. Visitors browse the catalog by category, and on each project's page, switch between Mobile / Tablet / Desktop viewports to see how the project adapts across devices — without leaving Glimpse.

Existing platforms each solve a piece of this problem. None solve all of it:

| Platform | What it does | What's missing |
|---|---|---|
| GitHub | Hosts the code | No visual layer — readers see a README, not a running app |
| Dribbble | Hosts screenshots | Static images only — no code access, no responsive testing |
| CodePen / CodeSandbox | In-browser editors | Built for editing, not for browsing or discovery |
| Awwwards | Curates production sites | Editorial only — no community submissions, no responsive testing |

Glimpse sits at the intersection: a community-driven gallery where every project has both a live cross-device preview *and* a direct link to the source code.

---

## Features

**Discovery**
- 15 curated categories (Finance, Health, AI/ML, Developer Tools, etc.)
- Free-form tags and tech-stack labels on every project
- Category filtering via shareable URLs

**Submission**
- GitHub OAuth sign-in
- Project metadata: title, description, GitHub URL, optional live demo URL
- Optional hero image upload (up to 5MB, stored via Supabase Storage)
- Tag and tech-stack chip inputs
- Multi-layer validation: client-side (react-hook-form + Zod), server-side (re-validated in Server Action), database-level (CHECK constraints)

**Cross-device responsive preview**
- Three preset viewports (Mobile 375px, Tablet 768px, Desktop 1280px)
- Auto-detects visitor's device for smart initial state
- Smooth iframe resize with loading skeletons
- Sandbox attributes for safely embedding third-party sites

**Project management**
- Project detail page with metadata, tech stack, tags, author card, and live preview
- Owner-only delete with confirmation dialog
- Automatic content updates via cache revalidation

---

## Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router) | Server Components allow direct DB access without API routes; no client-side fetch waterfalls |
| Language | TypeScript | Type-safe data flow from DB schema to UI |
| Styling | Tailwind CSS 4 + shadcn/ui | Design tokens via CSS variables; accessible component primitives via Radix |
| Database | Supabase Postgres | Real SQL — supports triggers, GIN indexes, CHECK constraints, RLS |
| Auth | Supabase Auth (GitHub OAuth) | One provider, one click for the target audience |
| Storage | Supabase Storage | Per-user folder isolation enforced by storage policies |
| Forms | react-hook-form + Zod | Shared schema between client validation and server action |
| Hosting | Vercel | Auto-deploy from main branch; free HTTPS and global CDN |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       Browser                               │
│  React Server Components + Client Components (hydrated)     │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   │  HTTPS
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                     Vercel Edge                             │
│  Next.js runtime · proxy.ts middleware (session refresh)    │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   │  Supabase JS client
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                  Supabase (Mumbai)                          │
│                                                             │
│  ┌────────────────┐  ┌──────────────┐  ┌────────────────┐  │
│  │  PostgREST     │  │  Auth (JWT)  │  │  Storage (S3)  │  │
│  └────────────────┘  └──────────────┘  └────────────────┘  │
│           │                                                 │
│           ▼                                                 │
│  ┌────────────────────────────────────────────────────┐    │
│  │              PostgreSQL                            │    │
│  │  · 5 tables with RLS policies                      │    │
│  │  · Triggers for auto-profile + counter sync        │    │
│  │  · GIN indexes for array + full-text search        │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## Key technical decisions

### Two-layer database security (GRANT + RLS)

Database access is controlled at two independent layers. `GRANT` statements at the table level decide whether the `anon` and `authenticated` roles can reach a table at all through the PostgREST API gateway. Row-Level Security policies then evaluate per-row predicates like `auth.uid() = user_id` for individual visibility.

Both layers must pass for a request to succeed. The publishable API key is shipped to browsers by design — security lives in the database, not in key secrecy.

### Postgres triggers for derived state

Two triggers replace what would otherwise be application-layer code:

- **`on_auth_user_created`** fires on `INSERT` into `auth.users` and atomically creates a matching row in `public.profiles`, extracting username and avatar from the OAuth metadata. Eliminates the class of bugs where a user exists without a profile.
- **`update_project_star_count`** maintains a denormalized `star_count` column on the projects table whenever a row is inserted or deleted from `stars`. Reduces project-card rendering from N+1 queries to a single column lookup.

Both triggers run in the same transaction as the originating write, so consistency is guaranteed.

### GIN indexes for arrays and search

B-tree indexes can't efficiently answer "does this array contain X" or "does this text mention Y." GIN (Generalized Inverted Index) maps each tag value or text token to a list of row IDs, similar to a search engine's inverted index. Used on `tags[]`, `tech_stack[]`, and a `to_tsvector` expression over `title || description`. Sub-millisecond filtering at hundreds of thousands of rows.

### Server Components for data fetching

Home, category, and detail pages are all Server Components that `await` Supabase queries directly. No `useEffect`, no loading spinners on initial render, no client-side waterfall. HTML arrives fully populated. Client Components are reserved for components that need browser state (form inputs, the viewport switcher, the delete dialog).

### Defense-in-depth form validation

The same Zod schema validates input at three layers:

1. Client-side via `@hookform/resolvers/zod` — instant feedback as the user types
2. Server-side in the Server Action — protects against bypassed clients
3. Database CHECK constraints — final safety net at the storage layer

Each layer can fail without compromising integrity.

### URL-as-state for filtering

Category filters are encoded in the URL (`/?category=finance`) rather than React state. Pages become bookmarkable, shareable, and indexable. The browser back button works correctly. Server Components re-render on URL change because Next.js treats `searchParams` as part of the request signature.

### Sandbox-isolated iframe previews

The viewport preview embeds third-party demo URLs in an `<iframe>` with `sandbox="allow-scripts allow-same-origin allow-forms allow-popups"`. The embedded site can run scripts and submit forms (so most real apps work), but is isolated from the parent page's DOM, cookies, and origin context.

---

## Schema

Five tables in `public`, all RLS-enabled:

| Table | Purpose |
|---|---|
| `profiles` | 1:1 mirror of `auth.users` with extra application fields (username, display_name, avatar_url, github_url, bio) |
| `categories` | Curated list of 15 categories, seeded at migration time, slug-style IDs for clean URLs |
| `projects` | Core table; FKs to `auth.users` and `categories`; `tags[]` and `tech_stack[]` arrays with CHECK constraints on length |
| `stars` | Composite primary key `(user_id, project_id)` prevents duplicate stars; trigger updates `projects.star_count` |
| `comments` | Defined for upcoming features; CHECK on body length, cascade delete on user removal |

Indexes include B-tree on foreign keys and timestamps, GIN on array columns, and a GIN index on the full-text search vector of title + description.

---

## Local development

```bash
# Clone
git clone https://github.com/Nikhil9569/showcase.git
cd showcase

# Install
npm install

# Environment
cp .env.local.example .env.local
# Add your Supabase URL and publishable key

# Run
npm run dev
```

Requires Node 20+ and a Supabase project. Schema migrations are in `supabase/migrations/`.

---

## Project structure

```
app/
  ├── page.tsx                     # Homepage with category grid
  ├── layout.tsx                   # Root layout with Header/Footer
  ├── submit/page.tsx              # New project form
  ├── projects/[id]/
  │   ├── page.tsx                 # Project detail with viewport preview
  │   └── not-found.tsx
  ├── auth/
  │   ├── callback/route.ts        # OAuth callback handler
  │   ├── error/page.tsx
  │   └── actions/                 # Server actions (signin, submit, delete)
components/
  ├── ui/                          # shadcn primitives
  ├── header.tsx                   # Auth-aware navigation
  ├── footer.tsx
  ├── project-card.tsx             # Grid card with hero image
  ├── category-chips.tsx           # URL-driven category filter
  ├── viewport-preview.tsx         # Cross-device iframe switcher
  ├── submit-form.tsx              # Submission form + tag inputs
  ├── delete-project-button.tsx    # Confirmation dialog + action
  └── auth/                        # Sign-in / sign-out buttons
lib/
  ├── supabase/
  │   ├── client.ts                # Browser Supabase client
  │   └── server.ts                # Server Supabase client (cookie-based session)
  ├── validation/
  │   └── project-schema.ts        # Shared Zod schema (client + server)
  └── utils.ts                     # cn() helper
proxy.ts                           # Next.js 16 proxy middleware (session refresh)
```

---

## License

MIT
