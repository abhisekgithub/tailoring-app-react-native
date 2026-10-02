# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Malakar Tailor — an Expo/React Native app for a tailoring business, with role-based
apps for owners/admins (`src/modules/OwnerApp.tsx`) and workers (`src/modules/WorkerApp.tsx`).
A customer-facing role exists in the data model but is stubbed out (not implemented in v1).

The backend API is a separate Java project at `C:\code\JAVA\tailoring`; check it for
endpoint contracts and response envelopes rather than inferring them from client code.

## Commands

```bash
npm run lint              # eslint . --ext .js,.jsx,.ts,.tsx
npm run lint:fix
npm run format             # prettier --write .
npm run typecheck           # tsc --noEmit
npm test                    # jest (jest-expo preset), --runInBand
npm run test:watch
npm run test:coverage       # required by CI; see coverage thresholds below
npm start                   # expo start --go
npm run start:dev-client
npm run android / npm run ios / npm run web
npm run e2e:maestro         # maestro test .maestro (requires a running app/simulator)
```

Run a single test file: `npm test -- __tests__/orderService.test.ts`
Run tests matching a name: `npm test -- -t "some test name"`

CI (`.github/workflows/ci.yml`, Node 20) runs `lint`, `typecheck`, and `test:coverage` on pushes to
`main`/`master` and on every pull request.

`package.json` sets `"type": "module"`, so Node-loaded config files must stay `.cjs`
(`jest.config.cjs`, `.eslintrc.cjs`), and `npm test` invokes Jest through
`node --experimental-vm-modules` rather than the plain `jest` binary.

Local setup: copy `.env.example` to `.env` (`EXPO_PUBLIC_API_BASE_URL`,
`EXPO_PUBLIC_BASE_IMAGE_URL`, `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`, `EXPO_PUBLIC_SENTRY_DSN`).
These are embedded in the client binary, so they're public, not secret. EAS build profiles
(`development` with dev client, `preview`, `production`) are in `eas.json`.

## Architecture

**Entry point chain**: `index.js` → `App.tsx` → `AppRoot`. `AppRoot` reads the
authenticated user from `AuthContext` and role-routes to `OwnerApp` (OWNER/ADMIN,
via `isManager()` in `src/utils/roles.ts`), `WorkerApp` (WORKER), a `CustomerStub`
(CUSTOMER, not yet built), or `LoginScreen` when unauthenticated. Each of
`OwnerApp`/`WorkerApp` owns its own `NavigationContainer` and navigator (drawer for
owner, native-stack for worker) — they are independent app shells, not shared
route trees.

**Auth** (`src/store/auth.store.tsx`): `AuthContextProvider` is the single source
of truth for `isAuthenticated`/`user`/`jwtToken`. On mount it loads the JWT from
`expo-secure-store` and the user profile from `AsyncStorage`, with a one-time
migration path off a legacy plaintext-JWT `AsyncStorage` key (`LEGACY_USER_KEY`).
`login()`/`logout()` also push the token into the axios client via
`setAuthToken`/`setLogoutHandler` (`src/core/client/client.ts`) so the HTTP layer
and the React context stay in sync outside of props. The actual credential call
(`POST auth/login`) lives in `src/auth/auth-lib.tsx`, used by `LoginScreen`, and
accepts both the enveloped (`{ data: { jwtToken } }`) and bare response shapes.

**API client** (`src/core/client/client.ts`): a single axios instance
(`APP_CONFIG.apiBaseUrl` from `const/appConfig.tsx`). The response interceptor
unwraps `response.data`, so every `api.get/post` call already returns the body —
callers still frequently guard with `res?.data ?? res` since some backend
endpoints wrap payloads in an extra `{ data: ... }` envelope and others don't. A
401 response invokes the registered logout handler automatically. `src/service/*`
holds one thin module per resource (order, product, user, workflow, dashboard)
that just calls `api` against `API_ENDPOINTS`.

**Config** (`const/appConfig.tsx`): reads `EXPO_PUBLIC_*` env vars first, falling
back to `expoConfig.extra` (populated by `app.config.ts` from the same env vars).
`requireHttpsUrl` enforces `https://` for the API/image base URLs outside of dev
(a `__DEV__` + `http://` combo is allowed for local backend testing). Also
publishes `API_ENDPOINTS`, `PRODUCT_CATEGORIES`, `PRODUCT_KINDS`, and
`resolveImageUrl()` for turning a bare filename into a full image URL against
`baseImageUrl`.

**Roles**: `LoginResUserRes.role` is one of `OWNER | WORKER | CUSTOMER | ADMIN`
(`src/model/AuthModel.tsx`). `isManager()` treats OWNER and ADMIN as equivalent
for routing purposes; don't assume OWNER is the only manager role when adding
gated screens/actions.

**Path aliases**: `@/*` → `src/*`, `const/*` → `const/*` (both declared in
`tsconfig.json` and mirrored in `jest.config.cjs` `moduleNameMapper` — keep them
in sync if either changes).

**Monitoring** (`src/core/monitoring.ts`): intentionally a no-op/Sentry-free
facade on the critical path so Expo Go / Metro boots without the Sentry native
module. Real Sentry wiring is expected only in EAS production builds; don't
"fix" this by importing `@sentry/react-native` directly elsewhere.

**local SQLite** (`src/core/db.js`): opens a local `expo-sqlite` database at
import time as a side effect; excluded from coverage and lint/test mocking
currently minimal — treat it as unfinished/experimental rather than load-bearing.

## Testing

- Preset is `jest-expo`; global mocks for `expo-secure-store`, AsyncStorage,
  `expo-constants`, `@sentry/react-native`, `expo-image`, and `@expo/vector-icons`
  live in `jest.setup.ts` — extend there rather than re-mocking per test file.
- `jest.config.cjs` `collectCoverageFrom`/`coveragePathIgnorePatterns` is a curated
  allowlist, not "all of src" — screens/components still under active development
  (e.g. `AddSell`, `AddWorker`, `ImagePicker`, map components, `RegisterScreen`,
  `db.js`) are explicitly excluded. Global coverage thresholds are currently low
  (35% stmts/functions/lines, 25% branches) — don't assume high coverage exists
  outside the allowlisted files.
- `.maestro/*.yaml` are Maestro E2E flows (login, owner navigation, products);
  they need a built/running app (`appId: com.malakar.tailor`), not just Jest.

## Conventions

- ESLint config extends `expo`, `@typescript-eslint/recommended`,
  `import/recommended`, and `prettier/recommended`; Prettier formatting is
  enforced as an ESLint error (`prettier/prettier: error`), so run
  `npm run format` (or `lint:fix`) rather than hand-formatting.
- `import/order` is enforced (builtin → external → internal groups, blank line
  between groups).
- `android/` and `ios/` are generated (gitignored) — this is a managed/prebuild
  Expo project; don't hand-edit native folders expecting changes to persist.
