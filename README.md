# ForestStep Frontend

An Angular 19 single-page application for the ForestStep tree-management platform. Provides an admin dashboard, user self-service portal, public landing page, and full i18n support (English + Myanmar).

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Angular 19 (standalone components) |
| Build | Angular CLI 19 + esbuild |
| UI Library | Angular Material 19 (M2 theme) |
| Icons | Material Design Icons (`<mat-icon>`) |
| Charts | `@swimlane/ngx-charts` (system health gauges & pies) |
| Routing | `@angular/router` with functional guards |
| HTTP | `@angular/common/http` + functional interceptor |
| State | RxJS `BehaviorSubject` in singleton services |
| i18n | `@ngx-translate/core` + `@ngx-translate/http-loader` |
| Forms | Reactive Forms (`FormBuilder` + `Validators`) |
| Date | `@angular/material/core` native date adapter |
| CSS | Component SCSS + Material utilities |

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Install Dependencies

```bash
npm install
```

### Development Server

```bash
ng serve
# or
npm start
```

The app will be served at `http://localhost:4200`.

### Build

```bash
ng build
```

Production output goes to `dist/foreststep-frontend/`.

### Watch Mode

```bash
ng build --watch --configuration development
# or
npm run watch
```

### Tests

```bash
ng test
```

---

## Project Structure

```
├── .editorconfig                    # EditorConfig (2-space, single quotes for TS)
├── .vscode/                         # VS Code workspace settings
│   ├── extensions.json              #   Recommends Angular Language Service
│   ├── launch.json                  #   Debug configs for ng serve / ng test
│   └── tasks.json                   #   Background task matchers
├── angular.json                     # Angular CLI workspace config
├── package.json                     # Dependencies & npm scripts
├── tsconfig.json                    # Base TypeScript config
├── tsconfig.app.json                # App TypeScript config
├── tsconfig.spec.json               # Test TypeScript config
├── public/                          # Static assets copied to dist
│   ├── favicon.ico
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── index.html                   # App HTML template (app-root, Google Identity script)
    ├── main.ts                      # bootstrapApplication(AppComponent, appConfig)
    ├── styles.scss                  # Material M2 theme (forest green palette) + utilities
    ├── environments/
    │   ├── environment.ts           # Dev API base URLs
    │   └── environment.prod.ts      # Prod API base URLs
    ├── assets/
    │   ├── hero.png
    │   ├── vite.svg
    │   ├── vue.svg
    │   └── i18n/
    │       ├── en.json              # English translations
    │       └── my.json              # Myanmar (Burmese) translations
    └── app/
        ├── app.component.ts          # Root <router-outlet>, language init
        ├── app.component.html        # (inline template in .ts; file kept for consistency)
        ├── app.component.scss
        ├── app.component.spec.ts
        ├── app.config.ts             # ApplicationConfig: router, http, i18n, APP_INITIALIZER
        ├── app.routes.ts             # Top-level routes
        ├── auth/                     # Authentication & identity
        │   ├── auth.service.ts         # Login, register, Google OAuth, password reset, refresh token, state
        │   ├── auth.guard.ts           # Token check for protected routes
        │   ├── role.guard.ts           # Role-based route guard (factory)
        │   ├── public-only.guard.ts    # Blocks authenticated users from public pages
        │   ├── login.component.{ts,html,scss}
        │   ├── signup.component.{ts,html,scss}          # Google OAuth + email registration
        │   ├── forgot-password.component.{ts,html,scss}
        │   └── reset-password.component.{ts,html,scss}
        ├── core/                     # Cross-cutting singletons
        │   ├── interceptors/
        │   │   └── auth.interceptor.ts  # JWT header + 401 redirect + ApiError mapping
        │   ├── models/
        │   │   └── api-error.model.ts   # ApiError class + ErrorResponse interface
        │   └── services/
        │       ├── api.service.ts       # HTTP wrapper (unwraps ApiResponse<T>.data)
        │       └── config.service.ts    # Loads public settings (Google OAuth + Maps config)
        ├── layout/                   # App shell
        │   ├── app-layout.component.{ts,html,scss}     # Root shell for authenticated pages
        │   ├── public-layout.component.{ts,html,scss}  # Shell for public pages (landing, login)
        │   ├── sidebar.component.{ts,html,scss}          # Admin sidebar (deep green)
        │   ├── user-sidebar.component.{ts,html,scss}     # User sidebar (light gradient)
        │   ├── navbar.component.{ts,html,scss}           # Top bar + role switch + language
        │   ├── layout.service.ts        # sidebarOpen$ / mobileOpen$ streams
        │   ├── view-mode.service.ts     # 'admin' | 'user' toggle (persisted)
        │   └── user-panel.scss          # User-panel design tokens
        ├── shared/
        │   └── utils/
        │       └── image-url.ts         # resolveImageUrl() helper
        └── views/                    # Feature pages
            ├── landing/                # Public marketing landing page
            ├── home/                   # Admin dashboard + dashboard.service.ts
            ├── user-home/              # User home + home-router dispatcher
            ├── my-trees/               # User tree card grid
            ├── trees/                  # Admin tree list/form/detail + activity log + lightbox
            │   ├── tree-activity-form.component.{ts,html,scss}
            │   ├── tree-activity-log.component.{ts,html,scss}
            │   └── tree-image-lightbox.component.{ts,html,scss}
            ├── species/                # Species list/form
            ├── users/                  # User list/form
            ├── roles/                  # Role list/form
            ├── settings/               # System settings (admin-only)
            └── system-health/          # System health + logs + audit dashboard (SYSTEM_ADMIN only)
                ├── log.model.ts
                └── log.service.ts
```

---

## Key Features

### Public Area
- **Landing page** — Marketing page with feature highlights and CTA
- **Sign In** (`/signin`) — Email/password login
- **Sign Up** (`/signup`) — Email registration + Google OAuth sign-up
- **Forgot Password** (`/forgot-password`) — Password reset request
- **Reset Password** (`/reset-password`) — Token-based password reset

### Admin Panel (`/app/*`)
- **Dashboard** — Stat cards (trees, species, users, roles, images, activities), quick actions, health & status breakdowns
- **Trees** — CRUD, multi-image upload, detail view, activity logging (WATERING, PRUNING, FERTILIZING, INSPECTION, PEST_CONTROL, MULCHING, STAKING, TRANSPLANTING, OTHER)
- **Species** — CRUD for tree species catalog
- **Users** — User management with role assignment
- **Roles** — Role list/form (requires `ROLE_SYSTEM_ADMIN`)
- **Settings** — System configuration management (requires `ROLE_SYSTEM_ADMIN`)
- **System Health** — Real-time dashboard with JVM, database, MinIO storage, disk, and application metrics; includes charts via `@swimlane/ngx-charts` (requires `ROLE_SYSTEM_ADMIN`)
- **Log Viewer** — Tabbed log viewer with System Logs and Application Logs. Filter by date, level, username, session ID, and logger. View request traces and user activity (requires `ROLE_SYSTEM_ADMIN`)

### User Panel (`/app/*`)
- **Home** — Personalized welcome, stats, latest trees carousel, activity timeline
- **My Trees** — Card grid of owned trees
- **Tree Detail** (`/app/my-trees/:id`) — Read-only detail with lightbox gallery

### Cross-Cutting
- **Role-based access** — `ADMIN`, `SYSTEM_ADMIN`, `USER` roles with normalized checks
- **View mode toggle** — Users with both admin and user roles can switch panels; persisted in `localStorage`
- **i18n** — English + Myanmar (Burmese), switchable via navbar
- **Image handling** — Relative URLs resolved against `imageBaseUrl`; absolute URLs passed through
- **Lightbox** — `TreeImageLightboxComponent` with keyboard navigation (arrow keys, escape, backdrop click)
- **Token refresh** — Automatic refresh token rotation support in `AuthService`

---

## Authentication Flow

1. `ConfigService` loads public settings (Google Client ID, Google Maps API Key, etc.) on app bootstrap via `APP_INITIALIZER`
2. `AuthService` hydrates user/token from `localStorage` on startup; if a stored user exists, sets `viewMode` based on roles
3. `publicOnlyGuard` redirects authenticated users away from `/`, `/signin`, `/signup`
4. `authGuard` redirects unauthenticated users to `/signin`
5. `roleGuard` blocks routes when the user lacks required roles
6. `authInterceptor` attaches `Authorization: Bearer <token>`, handles 401 by clearing storage and redirecting, and maps errors to `ApiError`
7. `refreshToken()` can be used to rotate the access token via the backend's refresh endpoint

---

## Environment Configuration

### Development

Edit `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080',
  imageBaseUrl: 'http://localhost:8080',
};
```

### Production

Edit `src/environments/environment.prod.ts`:

```ts
export const environment = {
  production: true,
  apiBaseUrl: 'https://api.foreststep.example.com',
  imageBaseUrl: 'https://api.foreststep.example.com',
};
```

---

## Scripts

| Script | Description |
|--------|-------------|
| `ng serve` / `npm start` | Dev server with HMR |
| `ng build` | Production build |
| `ng build --watch` / `npm run watch` | Development build with watch |
| `ng test` | Unit tests via Karma |

---

## Documentation

- **Design System & Architecture** — See [`DESIGN.md`](./DESIGN.md) for:
  - Visual design tokens (colors, typography, shadows)
  - Layout system specs
  - Component patterns (list, form, detail, user home)
  - State management details
  - API & error handling conventions
  - File & naming conventions
  - Checklist for adding new features

---

## License

Proprietary — ForestStep Platform
