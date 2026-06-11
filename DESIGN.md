# ForestStep Frontend — Design System & Architecture Guide

A reference for the visual design system, application architecture, and conventions used throughout the ForestStep Angular frontend. Use it when modifying layouts, creating new pages, adding features, or adjusting the theme.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Visual Design Tokens](#visual-design-tokens)
4. [Layout System](#layout-system)
5. [Component Architecture](#component-architecture)
6. [Page Patterns](#page-patterns)
7. [State Management](#state-management)
8. [API & Error Handling](#api--error-handling)
9. [Routing & Role-Based Access](#routing--role-based-access)
10. [Internationalization](#internationalization)
11. [File & Naming Conventions](#file--naming-conventions)
12. [How To Modify](#how-to-modify)
13. [Checklist for Adding a New Feature](#checklist-for-adding-a-new-feature)

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Angular 19 (standalone components, signals-friendly) |
| Build | Angular CLI 19 + esbuild |
| UI Library | Angular Material 19 (M2 theme) |
| Icons | Material Design Icons (`<mat-icon>`) |
| Charts | `@swimlane/ngx-charts` (gauges, pie charts, bar charts in System Health) |
| Routing | `@angular/router` with functional guards (`CanActivateFn`) |
| HTTP | `@angular/common/http` + functional interceptor |
| State | RxJS `BehaviorSubject` in singleton services |
| i18n | `@ngx-translate/core` + `@ngx-translate/http-loader` |
| Forms | Reactive Forms (`FormBuilder` + `Validators`) |
| Date | `@angular/material/core` native date adapter |
| CSS | Component SCSS + Material utilities |

---

## Project Structure

```
src/
├── index.html                       # App HTML template (app-root, Google Identity script)
├── main.ts                          # bootstrapApplication(AppComponent, appConfig)
├── styles.scss                      # Material M2 theme (forest green palette) + utilities
├── environments/
│   ├── environment.ts               # Dev API base URLs
│   └── environment.prod.ts            # Prod API base URLs
├── assets/
│   └── i18n/                        # en.json, my.json
└── app/
    ├── app.component.ts              # Root <router-outlet>, language init
    ├── app.config.ts                # ApplicationConfig: router, http, i18n, APP_INITIALIZER
    ├── app.routes.ts                # Top-level routes
    ├── auth/                        # Authentication & identity
    │   ├── auth.service.ts          #   login, register, Google OAuth, password reset, refresh token, state
    │   ├── auth.guard.ts            #   Token check for protected routes
    │   ├── role.guard.ts            #   Role-based route guard (factory)
    │   ├── public-only.guard.ts     #   Blocks authenticated users from public pages
    │   ├── login.component.{ts,html,scss}
    │   ├── signup.component.{ts,html,scss}       # Email + Google OAuth registration
    │   ├── forgot-password.component.{ts,html,scss}
    │   └── reset-password.component.{ts,html,scss}
    ├── core/                        # Cross-cutting singletons
    │   ├── interceptors/
    │   │   └── auth.interceptor.ts  #   JWT header + 401 redirect + ApiError mapping
    │   ├── models/
    │   │   └── api-error.model.ts   #   ApiError class + ErrorResponse interface
    │   └── services/
    │       ├── api.service.ts       #   get/post/put/delete/formData wrappers
    │       └── config.service.ts    #   Loads public settings (Google OAuth + Maps config)
    ├── layout/                      # App shell
    │   ├── app-layout.component.{ts,html,scss}    # Root shell for authenticated pages
    │   ├── public-layout.component.{ts,html,scss} # Shell for public pages
    │   ├── sidebar.component.{ts,html,scss}      # Admin sidebar
    │   ├── user-sidebar.component.{ts,html,scss} # User sidebar
    │   ├── navbar.component.{ts,html,scss}       # Top bar + role switch + i18n
    │   ├── layout.service.ts        #   sidebarOpen$ / mobileOpen$ streams
    │   ├── view-mode.service.ts     #   'admin' | 'user' toggle (persisted)
    │   └── user-panel.scss          #   design tokens + .theme-user overrides
    ├── shared/
    │   └── utils/
    │       └── image-url.ts         #   resolveImageUrl() helper
    └── views/                       # Feature pages
        ├── landing/                 # Public marketing landing page
        ├── home/                    # Admin dashboard + dashboard.service.ts
        ├── user-home/               # User home + home-router dispatcher
        ├── my-trees/                # User tree card grid
        ├── trees/                   # Admin tree list/form/detail + activity log + lightbox
        │   ├── tree-activity-form.component.{ts,html,scss}
        │   ├── tree-activity-log.component.{ts,html,scss}
        │   └── tree-image-lightbox.component.{ts,html,scss}
        ├── species/                 # Species list/form
        ├── users/                   # User list/form
        ├── roles/                   # Role list/form
        ├── settings/                # System settings (admin-only)
        └── system-health/           # System health + logs + audit dashboard (SYSTEM_ADMIN only)
            ├── log.model.ts
            └── log.service.ts
```

---

## Visual Design Tokens

### Color System

Colors are defined in two layers: Material theme tokens (used by components that respect theming) and CSS custom properties for the user panel.

#### Material Theme (`src/styles.scss`)

```scss
$forest-primary: mat.m2-define-palette(mat.$m2-green-palette, 700, 500, 900);
$forest-accent:  mat.m2-define-palette(mat.$m2-light-green-palette, 300, 200, 500);
$forest-warn:    mat.m2-define-palette(mat.$m2-red-palette, 700);
$forest-theme:   mat.m2-define-light-theme((color: (primary: $forest-primary, accent: $forest-accent, warn: $forest-warn), typography: mat.m2-define-typography-config(), density: -1));
```

#### Hard-coded Custom Colors

These appear in component SCSS and must be updated manually if you change the theme:

| Hex | Name | Files |
|-----|------|-------|
| `#064E3B` | Deep Forest | `sidebar.component.scss` (admin bg), `navbar.component.scss` (page title), `home.component.scss` (page title) |
| `#22C55E` | Bright Green | `sidebar.component.scss` (admin active link, brand icon, avatar) |
| `#1B5E20` | Dark Green | Table headers (text), `home.component.html` (banner heading) |
| `#E8F5E9` | Light Green | Table header backgrounds, `user-panel.scss` (`--user-surface-alt`) |
| `#F1F8E9` | Pale Green | Login background, `styles.scss` body background |
| `#F0FDF4` | Mint | Admin page content area |
| `#FAFBF7` | Warm White | `user-panel.scss` (`--user-bg`) — user panel page background |
| `#F8FAFC` | Slate | `app-layout.component.scss` content area |

#### User Panel Tokens (`src/app/layout/user-panel.scss`)

Exposed as CSS variables, scoped under `.theme-user` on the root layout:

| Token | Value | Usage |
|-------|-------|-------|
| `--user-bg` | `#FAFBF7` | Page background |
| `--user-surface` | `#FFFFFF` | Cards |
| `--user-surface-alt` | `#F1F8E9` | Sidebar gradient start |
| `--user-primary` | `#2E7D32` | Mid green (lighter than admin's `#064E3B`) |
| `--user-primary-soft` | `#66BB6A` | Hover/secondary green |
| `--user-accent` | `#F59E0B` | Warm amber chips/CTAs |
| `--user-text` | `#1F2937` | Main text |
| `--user-text-muted` | `#6B7280` | Secondary text |
| `--user-text-soft` | `#2E4A35` | Sidebar nav link text |
| `--user-border` | `rgba(46,125,50,0.12)` | Card / divider border |
| `--user-radius-lg` | `20px` | Card / hero corner radius |
| `--user-radius-sm` | `12px` | Buttons / inputs / nav links |
| `--user-shadow` | `0 4px 24px rgba(46,125,50,0.08)` | Default elevation |
| `--user-shadow-lg` | `0 12px 36px rgba(46,125,50,0.12)` | Hover elevation |

### Typography

| Element | Size | Weight | Color |
|---------|------|--------|-------|
| Page title (admin) | `1.5–1.75rem` | 700 | `#064E3B` |
| Page title (user welcome) | `1.75rem` | 700 | `var(--user-primary)` |
| Card title | `1–1.1rem` | 600 | `#111827` / `var(--user-primary)` |
| Section header | `1.1rem` | 600 | `var(--user-primary)` |
| Body text | `0.875–0.9rem` | 400 | `#1F2937` |
| Caption / meta | `0.75rem` | 400 | `#6B7280` / `var(--user-text-muted)` |
| Stat value | `1.75–2rem` | 700 | `#064E3B` / `var(--user-text)` |
| Stat label | `0.85rem` | 400 | `#6B7280` |

Default font: `Roboto, 'Helvetica Neue', sans-serif` (set globally in `styles.scss` and via the Google Fonts link in `index.html`).

### Border Radius

| Element | Radius |
|---------|--------|
| Buttons (default `mat-raised-button`) | `4px` (Material default) — overridden in user panel via `var(--user-radius-sm)` |
| Cards (admin) | `12px` (`.list-card`, `.health-card`, etc.) |
| Cards (user) | `20px` via `var(--user-radius-lg)` |
| Stat icons (admin) | `12px` |
| Stat icons (user) | `16px` |
| Avatars | `50%` |
| Chips | `999px` (pill) |
| Tree image wrappers | `8–12px` |
| Lightbox | `8px` |

### Shadows

| Element | Shadow |
|---------|--------|
| Admin cards | Material elevation-1 / `0 1px 3px rgba(0,0,0,0.05)` |
| Login card | Material elevation-8 |
| User cards | `var(--user-shadow)` (green-tinted, soft) |
| User card hover | `var(--user-shadow-lg)` |

---

## Layout System

### Layout Hierarchy

```
AppComponent (root <router-outlet>)
└── Routes
    ├── /                            → PublicLayoutComponent (publicOnlyGuard)
    │   ├── ''                       → LandingComponent
    │   ├── signin                   → LoginComponent
    │   ├── signup                   → SignupComponent
    │   ├── forgot-password          → ForgotPasswordComponent
    │   └── reset-password           → ResetPasswordComponent
    └── /app                         → AppLayoutComponent (authGuard)
        └── AppLayoutComponent
            ├── SidebarComponent        (viewMode === 'admin')
            │   OR UserSidebarComponent (viewMode === 'user')
            ├── NavbarComponent        (admin/user + role switch + i18n)
            └── <main class="content">
                └── router-outlet
                    ├── HomeComponent           (admin dashboard)
                    │   OR UserHomeComponent    (user home)
                    │   ← via HomeRouterComponent dispatcher at ''
                    ├── TreeListComponent / TreeFormComponent / TreeDetailComponent
                    ├── TreeActivityLogComponent / TreeActivityFormComponent
                    ├── SpeciesListComponent / SpeciesFormComponent
                    ├── UserListComponent / UserFormComponent
                    ├── RoleListComponent / RoleFormComponent
                    ├── SettingsComponent
                    ├── SystemHealthComponent
                    └── MyTreesComponent (own cards) + /my-trees/:id (TreeDetailComponent)
```

### `AppLayoutComponent`

The root shell for all authenticated pages. Swaps sidebars and theme class based on `ViewModeService`.

| Property | Value |
|----------|-------|
| Layout | Flex row (sidebar + main column) |
| Sidebar width | `260px` (collapsed `72px`) |
| Main `margin-left` | `260px` (or `72px` when collapsed) |
| Content padding | `24px` (admin) / `8px 4px 32px` (user home inside content) |
| Mobile | Sidebar becomes off-canvas drawer; mobile-open class slides in |

**Theme class application:**
```html
<div class="layout"
     [class.theme-admin]="(viewMode.viewMode$ | async) === 'admin'"
     [class.theme-user]="(viewMode.viewMode$ | async) === 'user'">
```

To change sidebar width, update both `sidebar.component.scss` and `user-sidebar.component.scss` (`.sidebar { width: 260px; }`) and `app-layout.component.scss` (`.main { margin-left: 260px; }`).

### `SidebarComponent` (Admin)

| Property | Value |
|----------|-------|
| Width | `260px` (collapsed `72px`) |
| Background | `#064E3B` (solid deep green) |
| Active link | `#22C55E` background, white text |
| Inactive link | `rgba(255,255,255,0.8)` text |
| Icons | Inline SVGs (20×20) |
| Nav structure | Home + My Trees (always); Trees, Species, Users, Roles, Settings, System Health (only when admin) |

**Adding a new admin nav item:** insert an `<a routerLink=...>` inside `.sidebar-nav` in `sidebar.component.html`.

### `UserSidebarComponent` (User)

| Property | Value |
|----------|-------|
| Width | `260px` (collapsed `72px`) |
| Background | `linear-gradient(180deg, #F1F8E9 0%, #E8F5E9 100%)` with `backdrop-filter: blur(6px)` |
| Corner radius | `0 var(--user-radius-lg) var(--user-radius-lg) 0` |
| Active link | `var(--user-primary)` background, white text, soft shadow |
| Inactive link | `var(--user-text-soft)` text |
| Nav structure | Home, My Trees |

### `NavbarComponent`

Sticky top bar showing the current page title, today's date, role-switch button (when applicable), and language menu.

| Property | Value |
|----------|-------|
| Height | `64px` |
| Background (admin) | White with `#064E3B` title text |
| Background (user) | `rgba(255,255,255,0.75)` with `backdrop-filter: saturate(180%) blur(10px)` |
| Border | `1px solid #e5e7eb` (admin) / `var(--user-border)` (user) |
| Page title mapping | Computed from `route` segments; supports `Home`, `TreeList`, `TreeNew`, `TreeEdit`, etc. |

**Role switch button:** visible only when `auth.hasBothRoles` is true. Toggles `viewMode.toggle()`. Label flips between `'nav.switchToUser'` and `'nav.switchToAdmin'`. Styled as a stroked pill (border `currentColor`).

---

## Page Patterns

### List Page Pattern (`*-list.component`)

Every list view follows the same structure:

```
<mat-card class="list-card">
  <mat-card-content>
    <div class="list-header">
      <mat-form-field appearance="outline" class="search-field">
        <input matInput [formControl]="searchControl" />
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>
      <span class="spacer"></span>
      <button mat-raised-button color="primary" (click)="router.navigate(['/.../new'])">
        <mat-icon>add</mat-icon> {{ 'common.new' | translate }}
      </button>
    </div>

    <div class="table-scroll">
      <table mat-table [dataSource]="items" matSort (matSortChange)="onSort($event)" class="data-table">
        <ng-container matColumnDef="...">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>...</th>
          <td mat-cell *matCellDef="let row">...</td>
        </ng-container>
        ...
        <tr mat-row *matRowDef="..." class="clickable-row" (click)="goToDetail(row.id)"></tr>
      </table>
    </div>

    <mat-paginator [length]="totalElements" [pageSize]="pageSize" [pageSizeOptions]="[10, 20, 50]" (page)="onPageChange($event)"></mat-paginator>
  </mat-card-content>
</mat-card>
```

**Conventions:**
- Service injects: `service`, `snack = inject(MatSnackBar)`, `router = inject(Router)`
- Search debounced `300ms`, resets to `pageIndex = 0`
- Sort sends `${active},${direction}` as the `sort` query param
- Delete uses `window.confirm()` then reloads the page; the kebab menu has a "View" entry (for `tree-list`) that navigates to details
- Rows are clickable (`cursor: pointer`, hover background `#f0fdf4`)

### Form Page Pattern (`*-form.component`)

Every form follows:

```
<mat-card class="form-card">
  <mat-card-header>
    <mat-card-title>{{ isEdit ? ('...editTitle' | translate) : ('...newTitle' | translate) }}</mat-card-title>
  </mat-card-header>
  <mat-card-content>
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <div class="form-grid">  <!-- 2-column responsive grid -->
        <mat-form-field *ngIf="isEdit" appearance="outline" class="w-full">
          <input matInput [value]="treeData?.registrationNumber" disabled />
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>...</mat-label>
          <input matInput type="..." formControlName="..." />
          <mat-error *ngIf="form.get('...')?.hasError('required')">Required</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>...</mat-label>
          <mat-select formControlName="...">
            <mat-option *ngFor="let o of options" [value]="o.id">{{ o.name }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full span-2">
          <mat-label>Notes</mat-label>
          <textarea matInput rows="3" formControlName="description"></textarea>
        </mat-form-field>

        <div class="image-upload span-2">
          <div class="upload-area" (click)="fileInput.click()">
            <input #fileInput type="file" accept="image/*" multiple (change)="onFileSelected($event)" hidden />
            <!-- preview grid + placeholder -->
          </div>
        </div>
      </div>

      <div class="form-actions">
        <button mat-stroked-button type="button" (click)="router.navigate(['/...'])">{{ 'common.cancel' | translate }}</button>
        <button mat-raised-button color="primary" type="submit" [disabled]="saving">
          <mat-spinner diameter="18" *ngIf="saving"></mat-spinner>
          <span *ngIf="!saving">{{ 'common.save' | translate }}</span>
        </button>
      </div>
    </form>
  </mat-card-content>
</mat-card>
```

**Conventions:**
- `isEdit` set from `Number(route.snapshot.paramMap.get('id'))`
- `onSubmit()` short-circuits on `form.invalid` and calls `form.markAllAsTouched()`
- Image upload supports multiple files (`File[]`), previews via `FileReader.readAsDataURL`
- On success, uploads images (if any) then navigates to the list
- Errors displayed via `MatSnackBar`

### Detail Page Pattern (`tree-detail.component`)

Used for `/trees/:id` (admin) and `/my-trees/:id` (user):

```
<div class="tree-detail-container">
  <div class="page-header">
    <button mat-icon-button (click)="goBack()" class="back-btn"><mat-icon>arrow_back</mat-icon></button>
    <div class="title-block">
      <h1 class="page-title">{{ tree.speciesName || tree.treeSpecies?.commonName || ... }}</h1>
      <p class="page-subtitle">#{{ tree.registrationNumber }}</p>
    </div>
    <span class="spacer"></span>
    <ng-container *ngIf="isAdmin && tree">
      <button mat-stroked-button color="primary" (click)="goEdit()"><mat-icon>edit</mat-icon> Edit</button>
      <button mat-stroked-button color="warn" (click)="deleteTree()"><mat-icon>delete</mat-icon> Delete</button>
    </ng-container>
  </div>

  <div class="detail-grid">
    <div class="media-section">
      <div class="hero-image" (click)="openLightbox(0)" [class.clickable]="primaryImage">
        <img *ngIf="primaryImage" [src]="resolveImageUrl(primaryImage)" alt="..." />
        <div *ngIf="!primaryImage" class="hero-placeholder"><mat-icon>park</mat-icon></div>
        <div *ngIf="primaryImage" class="hero-overlay"><mat-icon>zoom_in</mat-icon> View full size</div>
      </div>

      <div *ngIf="hasGallery" class="gallery">
        <h3 class="section-title">Images</h3>
        <div class="gallery-grid">
          <button *ngFor="let img of images.slice(1); let i = index" class="gallery-item" (click)="openLightbox(i + 1)">
            <img [src]="resolveImageUrl(img)" alt="..." />
          </button>
        </div>
      </div>
    </div>

    <div class="info-section">
      <mat-card class="info-card">
        <mat-card-content>
          <div class="chips">
            <span class="chip health-good">Excellent</span>
            <span class="chip status-mature">Mature</span>
          </div>

          <mat-divider class="divider"></mat-divider>

          <dl class="meta-list">
            <div class="meta-row"><dt>Species</dt><dd>Teak<br><i>Tectona grandis</i></dd></div>
            <div class="meta-row"><dt>Owner</dt><dd>John Doe</dd></div>
            <div class="meta-row"><dt>Planted</dt><dd>Jan 1, 2024</dd></div>
            ...
          </dl>

          <div *ngIf="tree.notes" class="notes">
            <h4>Notes</h4>
            <p>{{ tree.notes }}</p>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  </div>
</div>
```

**Image resolution logic:**
- Primary image = `tree.imageUrl` (if set)
- Gallery = `tree.images?.map(i => i.url)` (multi-image upload)
- Display order: primary first, then gallery (deduped)

**Endpoint selection:**
- If `auth.isAdmin` → `treeService.getById(id)` → `GET /api/admin/trees/{id}`
- Else → `treeService.getMyTreeById(id)` → `GET /api/user/trees/{id}` (backend enforces ownership)

**Lightbox:** Opened via `MatDialog.open(TreeImageLightboxComponent, { data: { images, startIndex } })`. Supports `ArrowLeft` / `ArrowRight` / `Escape` keys and backdrop click.

### User Home Pattern (`user-home.component`)

```
<div class="user-home">
  <section class="welcome">
    <div class="welcome-text">
      <h1>{{ 'userHome.welcome' | translate: { name: displayName } }}</h1>
      <p>{{ 'userHome.subtitle' | translate }}</p>
    </div>
    <div class="welcome-art" aria-hidden="true"><mat-icon>forest</mat-icon></div>
  </section>

  <section class="stats">
    <div class="stat-card" *ngFor="...">
      <div class="stat-icon stat-icon-trees"><mat-icon>park</mat-icon></div>
      <div class="stat-info">
        <div class="stat-value">{{ stats.total }}</div>
        <div class="stat-label">{{ 'userHome.stats.myTrees' | translate }}</div>
      </div>
    </div>
    ...
  </section>

  <section class="section">
    <div class="section-header">
      <h2>{{ 'userHome.latestTrees' | translate }}</h2>
      <button mat-button color="primary" (click)="goToAllTrees()">View all <mat-icon iconPositionEnd>arrow_forward</mat-icon></button>
    </div>
    <div class="carousel">
      <button *ngFor="let tree of latestTrees" class="carousel-card" (click)="goToTree(tree.id)">
        <div class="carousel-photo" (click)="openLightbox(tree, $event)">
          <img *ngIf="primaryImage(tree)" [src]="resolveImageUrl(primaryImage(tree))" alt="..." />
          <div *ngIf="!primaryImage(tree)" class="carousel-placeholder"><mat-icon>forest</mat-icon></div>
          <div class="photo-zoom"><mat-icon>zoom_in</mat-icon></div>
        </div>
        <div class="carousel-meta">
          <h3>{{ tree.speciesName || tree.treeSpecies?.commonName || ... }}</h3>
          <p>#{{ tree.registrationNumber }}</p>
        </div>
      </button>
    </div>
  </section>

  <section class="section">
    <h2>{{ 'userHome.activity' | translate }}</h2>
    <ol class="timeline">
      <li *ngFor="let ev of activity" class="timeline-item" (click)="goToTree(ev.treeId)">
        <span class="timeline-dot" [class.dot-register]="ev.icon === 'register'" [class.dot-update]="ev.icon === 'update'">
          <mat-icon *ngIf="ev.icon === 'register'">add_circle</mat-icon>
          <mat-icon *ngIf="ev.icon === 'update'">edit</mat-icon>
        </span>
        <div class="timeline-content">
          <p class="timeline-label">{{ formatLabel(ev) }}</p>
          <p class="timeline-date">{{ formatDate(ev.date) }}</p>
        </div>
      </li>
    </ol>
  </section>
</div>
```

**Data flow:**
- Loads `GET /api/user/me` for the user's name and `GET /api/user/trees` for the tree list.
- Stats: `total` (count), `healthy` (EXCELLENT or GOOD), `needsCare` (FAIR / POOR / CRITICAL / NEEDS_CARE).
- Latest trees: top 6 sorted by `updatedAt` (fallback `createdAt`) desc.
- Activity: each tree emits a `register` event on `createdAt` and an `update` event on `updatedAt` (only if different from `createdAt`). Sorted desc, top 8.
- Carousel photo click → `openLightbox(tree, $event)` (stops propagation so card click → details doesn't fire).
- Carousel card click → `goToTree(id)` → `/my-trees/:id`.
- Timeline item click → `goToTree(ev.treeId)` → `/my-trees/:id`.

---

## State Management

All state lives in `@Injectable({ providedIn: 'root' })` singleton services using `BehaviorSubject`. There is no NgRx or signal store.

| Service | Streams | Purpose |
|---------|---------|---------|
| `AuthService` | `user$`, `token$`, `refreshToken$`, `loading$`, `error$`, `isAuthenticated$`, `isAdmin$` | Authentication state + role helpers |
| `LayoutService` | `sidebarOpen$`, `mobileOpen$` | Sidebar collapse / mobile drawer |
| `ViewModeService` | `viewMode$` | Admin vs user panel (persisted in `localStorage`) |
| `ApiService` | none (request observables) | HTTP wrapper that unwraps `res.data` |

### Auth Service

```ts
class AuthService {
  user$: Observable<User | null>      // hydrated from localStorage on init
  token$: Observable<string | null>
  refreshToken$: Observable<string | null>
  isAdmin: boolean                    // synchronous, checks 'ADMIN' or 'SYSTEM_ADMIN' role
  isSystemAdmin: boolean              // synchronous, checks 'SYSTEM_ADMIN' role
  hasUserRole: boolean                // any non-ADMIN / non-SYSTEM_ADMIN role
  hasBothRoles: boolean                // isAdmin && hasUserRole — gates the role switch
  effectiveRoles: string[]
  isAdmin$: Observable<boolean>       // template-friendly variant
  isSystemAdmin$: Observable<boolean>
  isAuthenticated: boolean            // synchronous token check
  username: string
  fullName: string
  initials: string                    // 2-letter initials from fullName or username

  login(credentials): Observable<void>
  register(payload: RegisterPayload): Observable<void>
  googleSignIn(idToken: string): Observable<void>
  forgotPassword(email: string): Observable<void>
  resetPassword(token: string, newPassword: string): Observable<void>
  refreshToken(): Observable<string>  // rotates access token via backend refresh endpoint
  logout(): void
}
```

**Note on role names:** The backend `AuthResponseDto.roles` is a `Set<String>` of role **names** like `{"ADMIN", "USER"}` (without the `ROLE_` prefix). All role checks in the frontend compare against the unprefixed form by stripping `ROLE_` before checking.

### View Mode Service

```ts
class ViewModeService {
  viewMode$: Observable<'admin' | 'user'>
  current: 'admin' | 'user'
  setMode(mode): void                  // also writes to localStorage
  toggle(): void
}
```

- Default: `'admin'` (matches the "if user has both, route to admin first" requirement).
- Persistence key: `localStorage.viewMode`.
- On logout or app boot, `localStorage` is read first; fall-back is `'admin'`.

### Feature Service Pattern

Every feature (trees, species, users, roles, settings) has a `*.service.ts` that wraps `ApiService` calls:

```ts
@Injectable({ providedIn: 'root' })
export class TreeService {
  private api = inject(ApiService);

  getPage(page, size, sort, search?): Observable<TreePage>
  getById(id): Observable<Tree>
  create(body): Observable<Tree>
  update(id, body): Observable<Tree>
  delete(id): Observable<void>
  uploadImages(id, files: File[]): Observable<void>
  deleteImage(treeId: number, imageId: number): Observable<void>
  getMyTrees(): Observable<Tree[]>           // /api/user/trees
  getMyTreeById(id): Observable<Tree>        // /api/user/trees/{id}

  // Tree Activity CRUD
  getActivities(treeId: number): Observable<TreeActivity[]>
  createActivity(body): Observable<TreeActivity>
  updateActivity(id: number, body): Observable<TreeActivity>
  deleteActivity(id: number): Observable<void>
}
```

---

## API & Error Handling

### `ApiService` (`src/app/core/services/api.service.ts`)

Wraps `HttpClient` and unwraps the `data` field from the backend's `ApiResponse<T>` envelope:

```ts
get<T>(path, params?): Observable<T>     // GET  /api/...
post<T>(path, body): Observable<T>       // POST
put<T>(path, body): Observable<T>        // PUT
delete<T>(path): Observable<T>           // DELETE
postFormData<T>(path, formData): Observable<T>
putFormData<T>(path, formData): Observable<T>
```

Base URL comes from `environment.apiBaseUrl` (which is `http://localhost:8080` in dev).

### `auth.interceptor.ts`

Functional HTTP interceptor (`HttpInterceptorFn`) that:

1. Attaches `Authorization: Bearer <token>` from `localStorage` if present.
2. On error, constructs an `ApiError` from the backend's `ErrorResponse` body.
3. If the error is `401` (Unauthorized), clears `localStorage` and redirects to `/signin`.

### `ApiError` Class (`src/app/core/models/api-error.model.ts`)

```ts
class ApiError extends Error {
  status: number
  errorCode: string
  path: string
  details: Record<string, string> | null

  isUnauthorized(): boolean     // 401
  isForbidden(): boolean        // 403
  isNotFound(): boolean         // 404
  isConflict(): boolean         // 409
  isValidationError(): boolean  // 400 && errorCode === 'ERR_003'
  getFieldErrors(): Record<string, string>
}
```

### Image URL Helper

`resolveImageUrl(url: string | undefined): string` prepends `environment.imageBaseUrl` (or `apiBaseUrl` as fallback) to relative paths. Already-absolute URLs (`http://` / `https://`) are returned unchanged.

### `ConfigService` (`src/app/core/services/config.service.ts`)

Loads public runtime settings from the backend on app bootstrap. Registered in `app.config.ts` via `APP_INITIALIZER` so the app waits for it before rendering.

```ts
class ConfigService {
  googleEnabled: boolean
  googleClientId: string
  googleMapsApiKey: string
  load(): Promise<void>  // GET /api/settings/public
}
```

Used by `SignupComponent` to conditionally render the Google OAuth sign-up button. The `googleMapsApiKey` can be used for any future map integrations.

---

## Routing & Role-Based Access

### Route Structure

```ts
// src/app/app.routes.ts
[
  {
    path: '',
    component: PublicLayoutComponent,
    canActivate: [publicOnlyGuard],
    children: [
      { path: '', loadComponent: () => import('./views/landing/landing.component').then(m => m.LandingComponent) },
      { path: 'signin', component: LoginComponent },
      { path: 'signup', component: SignupComponent },
      { path: 'forgot-password', component: ForgotPasswordComponent },
      { path: 'reset-password', component: ResetPasswordComponent },
    ],
  },
  {
    path: 'app',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', loadComponent: () => import('./views/user-home/home-router.component').then(m => m.HomeRouterComponent) },
      { path: 'trees',      loadChildren: () => TREES_ROUTES,       canActivate: [roleGuard(['ROLE_ADMIN'])] },
      { path: 'species',    loadChildren: () => SPECIES_ROUTES,     canActivate: [roleGuard(['ROLE_ADMIN'])] },
      { path: 'users',      loadChildren: () => USERS_ROUTES,       canActivate: [roleGuard(['ROLE_ADMIN'])] },
      { path: 'roles',      loadChildren: () => ROLES_ROUTES,       canActivate: [roleGuard(['ROLE_SYSTEM_ADMIN'])] },
      { path: 'settings',   loadChildren: () => SETTINGS_ROUTES,    canActivate: [roleGuard(['ROLE_SYSTEM_ADMIN'])] },
      { path: 'system',     loadComponent: () => import('./views/system-health/system-health.component').then(m => m.SystemHealthComponent), canActivate: [roleGuard(['ROLE_SYSTEM_ADMIN'])] },
      { path: 'my-trees',   loadComponent: () => import('./views/my-trees/my-trees.component').then(m => m.MyTreesComponent) },
      { path: 'my-trees/:id', loadComponent: () => import('./views/trees/tree-detail.component').then(m => m.TreeDetailComponent) },
    ],
  },
  { path: '**', redirectTo: '' },
]
```

`TREES_ROUTES`:
```ts
[
  { path: '',         component: TreeListComponent },
  { path: 'new',      component: TreeFormComponent },
  { path: 'edit/:id', component: TreeFormComponent },
  { path: ':id',      component: TreeDetailComponent },
]
```

### Functional Guards

```ts
// publicOnlyGuard — blocks authenticated users from public pages
export const publicOnlyGuard: CanActivateFn = () => {
  const router = inject(Router);
  if (localStorage.getItem('token')) {
    router.navigate(['/app']);
    return false;
  }
  return true;
};

// authGuard — must have a token
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  if (!localStorage.getItem('token')) {
    router.navigate(['/signin']);
    return false;
  }
  return true;
};

// roleGuard — must have at least one of the allowed roles
export const roleGuard = (allowedRoles: string[]): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.currentUser;
  if (!user) { router.navigate(['/signin']); return false; }
  const hasRole = allowedRoles.some(role => {
    const normalized = role.replace(/^ROLE_/, '');  // accept both forms
    return user.roles.includes(role) || user.roles.includes(normalized);
  });
  if (!hasRole) { router.navigate(['/app']); return false; }
  return true;
};
```

### Home Router (Dispatcher)

The empty-path route loads `HomeRouterComponent`, which renders either `HomeComponent` (admin) or `UserHomeComponent` (user) based on `viewMode.viewMode$`:

```html
<app-home *ngIf="(viewMode.viewMode$ | async) === 'admin'"></app-home>
<app-user-home *ngIf="(viewMode.viewMode$ | async) === 'user'"></app-user-home>
```

### Role-Switch Behavior

- A user with `ADMIN` or `SYSTEM_ADMIN` only → admin sidebar, admin home, no switch button.
- A user with `USER` only → user sidebar, user home, no switch button (admin routes are blocked by `roleGuard`).
- A user with both `ADMIN`/`SYSTEM_ADMIN` and `USER` (or any non-admin role) → admin sidebar by default, switch button visible.
- Switching flips `viewMode`, persists to `localStorage`, and the next page refresh keeps the user in their preferred panel.

---

## Internationalization

Translation files live in `src/assets/i18n/`. Two locales are bundled:

- `en.json` — English
- `my.json` — Myanmar (Burmese)

The active language is persisted in `localStorage.locale` and defaults to `en`.

**Adding a new key:** add it to both files with parallel structure. Use `{{ 'parent.child' | translate }}` in templates and `translate.instant('parent.child', { name: 'X' })` in TypeScript for interpolation.

**Switching language:** done via the language menu in the navbar (`navbar.component.html`).

---

## File & Naming Conventions

- Components are standalone (`standalone: true`) and declared in their own files.
- Filename pattern: `kebab-case.component.ts` (TypeScript), `.html` (template), `.scss` (styles).
- Component class name: `PascalCase` + `Component` suffix.
- Selector: `app-kebab-case` (default).
- Services: `kebab-case.service.ts`; class `PascalCaseService`.
- Guards: `kebab-case.guard.ts`; export a `CanActivateFn` or factory.
- Interceptors: `kebab-case.interceptor.ts`; export a `HttpInterceptorFn`.
- Models: `kebab-case.model.ts`; export `interface` / `class`.
- Routes files: `<feature>.routes.ts` exporting `<FEATURE>_ROUTES`.
- Constants: `UPPER_SNAKE_CASE` at the top of the file.
- SCSS: prefer `:host { display: block; }` at the top; use BEM-ish flat class names; no global selectors.

---

## How To Modify

### Change the Admin Primary Color

1. Edit `src/styles.scss` — change the `$m2-green-palette` index (`700`, `500`, `900`) or swap palettes.
2. Update hard-coded values in:
   - `sidebar.component.scss` (`#064E3B`, `#22C55E`)
   - `navbar.component.scss` (title color, switch button color)
   - `home.component.scss` (page title color)
   - `home.component.html` (welcome banner — currently uses the green gradient)
3. Any list-view table headers (`#1B5E20`, `#E8F5E9`).

### Change the User Panel Primary Color

1. Edit `--user-primary` and `--user-primary-soft` in `src/app/layout/user-panel.scss`.
2. Most components consume these via `var(--user-*)`, so no other changes needed.

### Adjust Sidebar Width

1. `sidebar.component.scss` and `user-sidebar.component.scss`: `.sidebar { width: 260px; }` and `.sidebar.collapsed { width: 72px; }`.
2. `app-layout.component.scss`: `.main { margin-left: 260px; }` and `.layout.sidebar-collapsed .main { margin-left: 72px; }`.

### Add a New Dashboard Stat Card

In `home.component.html`, copy a `.stat-card` block and update the icon, label, value, and click handler:

```html
<mat-card class="stat-card clickable-card" (click)="goTo('/your-route')">
  <mat-card-content>
    <div class="stat-header">
      <mat-icon class="stat-icon">icon_name</mat-icon>
      <span class="stat-label">{{ '...' | translate }}</span>
    </div>
    <div class="stat-value">{{ stats?.yourCount ?? 0 }}</div>
  </mat-card-content>
</mat-card>
```

Add the count fetch in `home.component.ts` and a field to the `DashboardStats` interface.

### Add a New Stat Card to the User Home

In `user-home.component.html`, copy a `.stat-card` block in the `.stats` section. Add the value to the `stats` getter in `user-home.component.ts` (it computes from `this.trees`).

### Change Table Pagination

In any `*-list.component.html`:
```html
<mat-paginator [pageSize]="pageSize" [pageSizeOptions]="[10, 20, 50]" ...>
```

### Customize Auth Pages

All public auth pages (login, signup, forgot-password, reset-password) are styled under `src/app/auth/*.scss`. They share a forest-green theme using Material's `mat-card`, `mat-form-field`, and `mat-spinner`. The `SignupComponent` also includes a Google Identity Services button (rendered conditionally when `config.googleClientId` is available).

The public pages are wrapped by `PublicLayoutComponent`, which provides a consistent navbar and footer. To change the landing page, edit `src/app/views/landing/landing.component.{ts,html,scss}`.

---

## Checklist for Adding a New Feature

1. **Model** → `src/app/views/<feature>/<feature>.model.ts`
2. **Service** → `src/app/views/<feature>/<feature>.service.ts` (wraps `ApiService`)
3. **List component** → `*.list.component.{ts,html,scss}` following the list pattern
4. **Form component** → `*.form.component.{ts,html,scss}` following the form pattern
5. **Routes** → `<feature>.routes.ts` exporting `<FEATURE>_ROUTES` (list, new, edit/:id)
6. **Top-level route** → add a child to `app.routes.ts` under `AppLayoutComponent.children` with the `/app` prefix
7. **Nav links** → add `<a routerLink="/app/...">` to `sidebar.component.html` (admin) and `user-sidebar.component.html` (user) as appropriate
8. **Page title** → add an entry to the `titles` map in `navbar.component.ts`
9. **i18n keys** → add to both `en.json` and `my.json`
10. **Detail page** (if needed) → add a `*.detail.component.{ts,html,scss}` and a route entry
11. **Role gating** → wrap the route in `canActivate: [roleGuard(['ROLE_ADMIN'])]` or `[roleGuard(['ROLE_SYSTEM_ADMIN'])]` as appropriate
