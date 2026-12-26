# AI AGENT INSTRUCTIONS

**PRIORITY**: If `./AGENTS.local.md` exists, its instructions take over the one in this file.

## ⚠️ MANDATORY: TASK COMPLETION CHECKLIST

**Every task is incomplete until all of the following pass from `apps/www/`**:

```bash
pnpm run lint --fix        # must pass (auto-fixes where possible)
pnpm run fmt               # must pass (auto-formats where possible)
pnpm run validate-code     # must pass
pnpm run test:unit         # must pass (one-shot unit test run)
pnpm run test:e2e          # must pass
```

> Do NOT consider a task done until these all pass. Run them after every change, not just at the end.

**PROJECT**: Next.js frontend app deployed to Vercel at https://melvin.la
**WORKING DIRECTORY**: This current directory

## FILE STRUCTURE

```
.storybook/               # Storybook configuration
e2e/                      # Playwright end-to-end tests
├── helpers.ts            # Playwright helpers, most imports should be made from here
├── beatmaker.spec.ts     # Beatmaker e2e tests
├── blog.spec.ts          # Blog e2e tests
├── fortnite.spec.ts      # Fortnite e2e tests
├── home.spec.ts          # Home page e2e tests
├── locale-detection.spec.ts # Locale detection/redirect e2e tests
├── timezones.spec.ts     # Timezones e2e tests
└── uuid.spec.ts          # UUID e2e tests
messages/                 # i18n files
src/
├── app/                  # Next.js App Router pages
│   ├── api/trpc/[trpc]/  # tRPC API route handler
│   └── globals.css       # Global styles + Tailwind config
├── features/             # Self-contained feature modules
│   ├── beatmaker/        # Beatmaker game (components/, models/)
│   ├── blog/             # Blog (components/, models.ts, ssg/)
│   ├── conway/           # Conway's Game of Life (components/, models/)
│   ├── fortnite/         # Fortnite stats tool (backend/, components/, hooks/)
│   ├── home/             # Home page (components/, models.ts, utils/)
│   ├── pathfinding/      # Pathfinding tool (components/, utils/)
│   ├── string-length/    # String length tool (components/)
│   ├── timestamp/        # Timestamp tool (components/)
│   ├── timezones/        # Timezones tool (components/)
│   └── uuid/             # UUID tool (components/)
├── shared/               # Cross-feature shared code
│   ├── components/       # Shared React components (icons/, layout/)
│   ├── hooks/            # Shared custom React hooks
│   └── utils/            # Shared utility functions
    ├── tests.tsx     # React Testing Library helpers (re-export from here)
    └── mocks/        # Shared vi.mock helpers (e.g. dynamic.tsx for next/dynamic)
├── trpc/                 # tRPC BFF setup
│   ├── init.ts           # tRPC initialization (procedures, middleware)
│   ├── client.tsx        # TRPCReactProvider + useTRPC hook
│   ├── query-client.ts   # TanStack Query client factory
│   ├── mock.ts           # MSW server setup for unit tests
│   └── routers/_app.ts   # Root router (aggregates feature routes)
└── bundled_static/       # Static content processed at build time
    └── content/blog/     # MDX blog posts
```

## ARCHITECTURE

**Framework**: Latest version of Next.js with App Router
**Language**: TypeScript
**Styling**: Tailwind CSS + HeroUI components
**Package Manager**: pnpm
**Routing**: App Router (`src/app/` directory structure)
**Testing**:

- unit-test: Vitest + React Testing Library + helpers in `src/shared/utils/tests.tsx`
- end-to-end: Playwright
- Visual regression: Storybook + Chromatic
- Mock API: MSW

**Internationalization**: `next-intl`
**Logger**: `@sentry/nextjs`

### Key Dependencies

- `next-mdx-remote`: MDX content rendering
- `rehype-pretty-code` + `shiki`: build-time syntax highlighting for blog code blocks (no client-side highlighter)
- `@tanstack/react-query`: Server state management
- `@trpc/client` + `@trpc/server` + `@trpc/tanstack-react-query`: tRPC BFF layer
- `zod`: Input validation for tRPC procedures
- `@heroui/react`: UI component library
- `motion`: Animations
- `next-themes`: Theme switching

### Code Organization

The app directory should only contain routing and layout files. Code is organized into self-contained feature modules under `src/features/[feature]/`, and cross-feature shared code lives in `src/shared/`.

## IMPORT CONVENTIONS

**REQUIRED**: Use `#` prefix for all src imports (mapped to `./src/`)

```typescript
// ✅ Correct
import { BlogPost } from "#features/blog/components/Post";
import { useStats } from "#features/fortnite/hooks/useStats";
import { Navbar } from "#shared/components/layout/NavBar/Navbar";

// ❌ Wrong
import { BlogPost } from "../features/blog/components/Post";
import { BlogPost } from "./src/features/blog/components/Post";
```

**Exception**: Relative imports only for files in same directory

```typescript
// ✅ Acceptable if in same folder
import { helper } from "./helper";
```

## COMPONENT PATTERNS

### File Naming

- Components: PascalCase directories and files
- Tests: `ComponentName.test.tsx` (same directory)
- Stories: `ComponentName.stories.tsx` (same directory)

### Organization

- Feature-specific code: `src/features/[feature]/components/`
- Shared/cross-feature components: `src/shared/components/`
- Feature-specific hooks: `src/features/[feature]/hooks/`
- Shared hooks: `src/shared/hooks/`
- Feature-specific models/utils: `src/features/[feature]/models/` or `src/features/[feature]/utils/`
- Shared utilities: `src/shared/utils/`

### Required Files for New Components

1. Component file: `ComponentName.tsx`
2. Test file: `ComponentName.test.tsx`
3. Story file: `ComponentName.stories.tsx`

## BLOG SYSTEM

**Content Location**: `src/bundled_static/content/blog/<article_key>/<language_code>.mdx`
**Build Process**:

1. `scripts/prebuild.ts` - Processes MDX files into SQLite database
2. `scripts/postbuild.ts` - Post-build cleanup

**MDX Frontmatter Format**:

```yaml
---
title: "Article Title"
slug: "url-slug"
excerpt: "Short description"
image: "cover.avif"
ogImage: "cover.jpg"
createdAt: "2025-07-03"
updatedAt: "2025-07-03" # optional
---
```

**Code Highlighting**: Fenced code blocks are highlighted at build time by Shiki via `rehype-pretty-code` (dual light/dark theme emitted as CSS variables and switched in `globals.css`; no highlighting JS ships to the browser). Use a ` ```hidden ` fence to keep diagram source in the MDX without rendering it — the `removeHiddenCode` remark plugin strips those fences before highlighting.

**Dev Note**: Restart dev server after blog content changes.

## API INTEGRATION (tRPC BFF)

The backend is a **tRPC BFF** (Backend For Frontend) co-located in this Next.js app — there is no separate Go API server for web features.

**tRPC Setup**:

- `src/trpc/init.ts` — defines `baseProcedure` and `createTRPCRouter` (Sentry middleware included)
- `src/trpc/routers/_app.ts` — root router that composes all feature routes
- `src/trpc/client.tsx` — exports `TRPCReactProvider` (wrap layout) and `useTRPC` hook
- API endpoint served at `/api/trpc`

**Adding a new tRPC route**:

1. Create `src/features/[feature]/backend/myEndpoint.ts` — define a `baseProcedure` endpoint with Zod input
2. Export it from `src/features/[feature]/backend/index.ts`
3. Add it to `src/trpc/routers/_app.ts`
4. Create `src/features/[feature]/backend/myEndpoint.mock.ts` — MSW handler for unit tests
5. Register the handler in `src/trpc/mock.ts`

**Using tRPC in a component**:

```typescript
import { useTRPC } from "#trpc/client";
import { useQuery } from "@tanstack/react-query";

const trpc = useTRPC();
const { data } = useQuery(trpc.myEndpoint.queryOptions({ ... }));
```

## Testing

- API endpoints are mocked using MSW. The MSW server is set up in `src/trpc/mock.ts`.
- Feature-specific mock handlers live in `src/features/[feature]/backend/*.mock.ts`.
- Fixtures are co-located in `src/features/[feature]/backend/fixtures/`.
- Any tRPC endpoint change requires updating the corresponding mock handler.
- New endpoints must have a mock handler registered in `src/trpc/mock.ts`.
- Mocks should support triggering error states (pass a special value to the input).
- Playwright tests should import helpers from `e2e/helpers.ts`.
- `next/dynamic` imports must be mocked in unit tests using the shared helper:

```typescript
import { dynamicMock } from "#shared/utils/mocks/dynamic";

vi.mock(import("next/dynamic"), () => dynamicMock);
```

## INTERNATIONALIZATION (i18n)

**Configuration**: `src/i18n/`
**Messages**: `messages/`
**Routing**: There is no next-intl middleware. `localePrefix` is `"always"`, so
every locale — including the default `en` — is served under a prefix
(`/en/blog`, `/fr/blog`). Those prefixed routes are real (no rewrite), so
client navigation and RSC prefetch work like any other route. Bare, unprefixed
URLs (`/`, `/blog`) have no page; they **redirect** to a prefixed route via the
static rules in `src/i18n/routing-rules.ts` (wired into `next.config.ts` as
`redirects()`): the `NEXT_LOCALE` cookie wins, else the `Accept-Language`
primary language, else the default locale. These compile into Vercel's edge
routing config, so the prefixed pages are served from the CDN without invoking
a function. Do NOT reintroduce a rewrite for an unprefixed default locale
(`localePrefix: "as-needed"`): it forces a per-request middleware and breaks
RSC/soft navigation. The language switcher records the explicit choice in the
`NEXT_LOCALE` cookie (so bare-URL detection honors it) and `metadata.ts` emits
prefixed canonical/hreflang URLs for every locale.

### Adding a New Locale

1.  Update `src/i18n/locales.ts`:
    - Add the new locale code to the `locales` array.
2.  Create a new message file:
    - Create `messages/[locale].json` (e.g., `messages/es.json`).
    - Fill out the file based off `messages/en.d.json.ts`.
3.  Add the language to the `languages` record in
    `src/shared/components/layout/NavBar/language-switcher.tsx` (typed
    `Record<Locales, ...>`, so the build fails until you do).
4.  Write all the blog articles for that locale (`src/bundled_static/content/blog/*/[locale].mdx`)
5.  Configure Font:
    - Check if the language requires a specific Noto font (e.g., Noto Sans JP).
    - If needed, import and configure it in `src/app/[locale]/layout.tsx`.
    - Add the variable to `src/app/globals.css`.
    - Note: We provide Latin-specific font variables (e.g., `--font-condensed-latin`) in `globals.css` for cases where a specific Western font (like Baikal) must be used regardless of the locale. Use these specific variables/classes when the design demands it.

### Adding New Strings

1.  Add the key-value pair to `messages/en.json` (source of truth).
2.  Add the corresponding translation to all other `messages/[locale].json` files.
3.  Use nested keys for organization (e.g., `"HomePage": { "title": "..." }`).

### Usage in Components

```typescript
import { useTranslations } from 'next-intl';

export function MyComponent() {
  const t = useTranslations('HomePage');
  return <h1>{t('title')}</h1>;
}
```

## ENVIRONMENT VARIABLES

**Development** (`.env.development` - committed):

```
NEXT_PUBLIC_API_URL=http://localhost
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_GCP_MAP_API_KEY=
```

**Local** (`.env.local` - gitignored): Add sensitive/personal config here

## Logging, Tracing, and Error tracking

These examples should be used as guidance when configuring Sentry functionality within a project.

### Exception Catching

Use `Sentry.captureException(error)` to capture an exception and log the error in Sentry.
Use this in try catch blocks or areas where exceptions are expected

### Tracing Examples

Spans should be created for meaningful actions within an applications like button clicks, API calls, and function calls
Use the `Sentry.startSpan` function to create a span
Child spans can exist within a parent span

#### Custom Span instrumentation in component actions

The `name` and `op` properties should be meaninful for the activities in the call.
Attach attributes based on relevant information and metrics from the request

```javascript
function TestComponent() {
  const handleTestButtonClick = () => {
    // Create a transaction/span to measure performance
    Sentry.startSpan(
      {
        op: "ui.click",
        name: "Test Button Click",
      },
      (span) => {
        const value = "some config";
        const metric = "some metric";

        // Metrics can be added to the span
        span.setAttribute("config", value);
        span.setAttribute("metric", metric);

        doSomething();
      },
    );
  };

  return (
    <button type="button" onClick={handleTestButtonClick}>
      Test Sentry
    </button>
  );
}
```

### Logs

Where logs are used, ensure Sentry is imported using `import * as Sentry from "@sentry/nextjs"`
Enable logging in Sentry using `Sentry.init({  enableLogs: true })`
Reference the logger using `const { logger } = Sentry`
Sentry offers a consoleLoggingIntegration that can be used to log specific console error types automatically without instrumenting the individual logger calls

#### Configuration

In NextJS the client side Sentry initialization is in `instrumentation-client.(js|ts)`, the server initialization is in `sentry.server.config.ts` and the edge initialization is in `sentry.edge.config.ts`
Initialization does not need to be repeated in other files, it only needs to happen the files mentioned above. You should use `import * as Sentry from "@sentry/nextjs"` to reference Sentry functionality

##### Baseline

```javascript
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  enableLogs: true,
});
```

##### Logger Integration

```javascript
Sentry.init({
  integrations: [
    // send console.log, console.warn, and console.error calls as logs to Sentry
    Sentry.consoleLoggingIntegration({ levels: ["log", "warn", "error"] }),
  ],
});
```

#### Logger Examples

`logger.fmt` is a template literal function that should be used to bring variables into the structured logs.

```javascript
logger.trace("Starting database connection", { database: "users" });
logger.debug(logger.fmt`Cache miss for user: ${userId}`);
logger.info("Updated profile", { profileId: 345 });
logger.warn("Rate limit reached for endpoint", {
  endpoint: "/api/results/",
  isEnterprise: false,
});
logger.error("Failed to process payment", {
  orderId: "order_123",
  amount: 99.99,
});
logger.fatal("Database connection pool exhausted", {
  database: "users",
  activeConnections: 100,
});
```

## COMMANDS

```bash
pnpm run dev          # Start dev server
pnpm run build        # Production build
ANALYZE=true pnpm run build  # Build + open bundle analyzer report
pnpm run check-types  # TypeScript type check
pnpm run lint         # oxlint check
pnpm run fmt          # Format code with oxfmt
pnpm run test:unit    # Run all unit tests
pnpm run test:e2e     # Run all end-to-end tests
pnpm run knip         # Check unused dependencies
pnpm i18n:check       # Check i18n consistency
pnpm validate-code    # Validate code quality
```

## QUALITY REQUIREMENTS

**Eslint/oxlint**: must not disable any rules unless absolutely necessary.

**critical**: Always make sure this file is up to date with the latest standards and code architecture when changing any piece of code.

**New Component Checklist**:

- [ ] Component implementation
- [ ] Unit tests (.test.tsx)
- [ ] Updated end-to-end tests if applicable
- [ ] Storybook stories (.stories.tsx)
- [ ] Proper imports using `#` prefix
- [ ] Documentation (this file) updated if applicable

## COMMIT STANDARDS

**Format**: Conventional Commits (https://conventionalcommits.org/)
**Scopes**: Feature name, then optionally project name
**Examples**:

```
feat(blog): add MDX support for code blocks
fix(fortnite,web): resolve API connection issues
```

**Validation**: See `../../../.github/semantic.yml` for allowed types

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
