# ForestStep Frontend

A Vue 3 + Vuetify 3 admin dashboard for the ForestStep tree management system.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Getting Started](#getting-started)
4. [Design System](#design-system)
5. [Component Architecture](#component-architecture)
6. [Page Patterns](#page-patterns)
7. [State Management](#state-management)
8. [API & Error Handling](#api--error-handling)
9. [Routing](#routing)
10. [How To Modify](#how-to-modify)

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Vue 3 (Composition API + `<script setup>`) |
| Build Tool | Vite 8 |
| UI Library | Vuetify 3 |
| Icons | Material Design Icons (MDI) |
| State | Pinia |
| Routing | Vue Router 4 (history mode) |
| HTTP | Axios |
| CSS | Scoped CSS + Vuetify utility classes |

---

## Project Structure

```
src/
├── api/
│   ├── axios.js              # Axios instance + interceptors + ApiError class
│   └── index.js              # API endpoint definitions (auth, trees, users, etc.)
├── components/
│   ├── AppLayout.vue         # Root shell: Sidebar + Navbar + page content
│   ├── Navbar.vue            # Top header bar with dynamic page title
│   ├── Sidebar.vue           # Fixed left navigation (260px)
│   └── HelloWorld.vue        # Scaffold demo component (safe to delete)
├── plugins/
│   └── vuetify.js          # Theme config, color tokens, component defaults
├── router/
│   └── index.js            # Route definitions + auth guards
├── stores/
│   ├── auth.js             # Authentication state (token, user, login/logout)
│   ├── trees.js            # Tree CRUD state
│   ├── species.js          # Species CRUD state
│   └── users.js            # User & Role CRUD state
├── utils/
│   └── errorHandler.js     # Error message & field-level error helpers
├── views/
│   ├── HomeView.vue        # Dashboard with stats cards
│   ├── LoginView.vue       # Full-screen login page (desktop + mobile)
│   ├── trees/
│   │   ├── TreeList.vue    # Data table with search + delete dialog
│   │   └── TreeForm.vue    # Create / edit form (shared component)
│   ├── species/
│   │   ├── SpeciesList.vue
│   │   └── SpeciesForm.vue
│   ├── users/
│   │   ├── UserList.vue
│   │   └── UserForm.vue
│   └── roles/
│       ├── RoleList.vue
│       └── RoleForm.vue
├── style.css               # Global base styles + reusable utilities
├── main.js                 # App bootstrap
└── App.vue                 # Root `<v-app>` wrapper
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Dev server (port 5173 by default)
npm run dev

# Production build
npm run build
```

The dev proxy is configured in `vite.config.js` to forward `/api` to `http://localhost:8080`.

---

## Design System

### Color Palette

The project uses a **forest green** primary palette. All colors are defined in `src/plugins/vuetify.js`.

| Token | Light Theme | Dark Theme | Usage |
|-------|-------------|------------|-------|
| `primary` | `#2E7D32` | `#66BB6A` | Buttons, links, active states |
| `secondary` | `#81C784` | `#A5D6A7` | Accents, chip backgrounds |
| `accent` | `#43A047` | `#81C784` | Highlights |
| `background` | `#F1F8E9` | `#1B5E20` | Page background |
| `surface` | `#FFFFFF` | `#2E7D32` | Cards, dialogs |
| `error` | `#C62828` | `#EF5350` | Errors, delete actions |
| `success` | `#2E7D32` | `#66BB6A` | Success states |
| `info` | `#0288D1` | `#29B6F6` | Info chips |
| `warning` | `#F9A825` | `#FFCA28` | Warning chips |
| `on-primary` | `#FFFFFF` | `#1B5E20` | Text on primary |
| `on-background` | `#1B5E20` | `#E8F5E9` | Text on background |

**Custom hard-coded colors** (used in scoped styles outside Vuetify tokens):

| Hex | Name | Where Used |
|-----|------|------------|
| `#064E3B` | Deep Forest | Sidebar background, welcome banner |
| `#22C55E` | Bright Green | Active nav link, brand icon, stat icons |
| `#1B5E20` | Dark Green | Brand panel, table header text |
| `#E8F5E9` | Light Green | Table header background, search bar |
| `#F1F8E9` | Pale Green | Form panel background |

### Typography

| Element | Size | Weight | Color |
|---------|------|--------|-------|
| Page title (h2) | `1.25rem` | 700 | `#064E3B` |
| Card title | `1rem` | 600 | `#111827` |
| Body text | `0.875rem` | 400 | `#6B7280` |
| Caption / meta | `0.75rem` | 400 | `#6B7280` |
| Stat value | `1.5rem` | 700 | `#111827` |
| Stat label | `0.875rem` | 400 | `#6B7280` |

Font family: `Roboto, system-ui, sans-serif` (set in `style.css`).

### Spacing Scale

| Token | Value | Common Use |
|-------|-------|------------|
| `xs` | `4px` | Inline gaps, chip padding |
| `sm` | `8px` | Button gaps, small margins |
| `md` | `12px` | Card padding, form row gaps |
| `lg` | `16px` | Section gaps, grid gaps |
| `xl` | `20px` | Card internal padding |
| `2xl` | `24px` | Page padding, banner padding |
| `3xl` | `32px` | Large section spacing |

### Border Radius

| Element | Radius |
|---------|--------|
| Buttons | `lg` (8px) |
| Cards | `xl` (12px) or `lg` (8px) |
| Dialogs | `lg` (8px) |
| Inputs | `lg` (8px) |
| Stat icons | `12px` |
| Avatars | `50%` |
| Chips | `6px` (tonal) / `50%` (pill) |

### Shadows

| Element | Shadow |
|---------|--------|
| Cards | `elevation-1` (`0 1px 3px rgba(0,0,0,0.05)`) |
| Login card | `elevation-8` |
| Welcome banner | Decorative radial gradients |

---

## Component Architecture

### Layout Hierarchy

```
App.vue (v-app)
└── RouterView
    ├── LoginView            (public route, full-screen)
    └── AppLayout.vue        (authenticated routes)
        ├── Sidebar.vue      (fixed left, 260px)
        ├── Navbar.vue       (sticky top, 64px)
        └── <main>           (router-view for pages)
            ├── HomeView.vue
            ├── TreeList.vue / TreeForm.vue
            ├── SpeciesList.vue / SpeciesForm.vue
            ├── UserList.vue / UserForm.vue
            └── RoleList.vue / RoleForm.vue
```

### `AppLayout.vue`

The shell for all authenticated pages.

| Property | Value |
|----------|-------|
| Layout | Flex row (sidebar + main column) |
| Sidebar | Fixed `260px`, `margin-left: 260px` on main |
| Page padding | `24px` |
| Background | `#f0fdf4` |

**To adjust sidebar width:** update both `.sidebar { width }` and `.main-content { margin-left }`.

### `Sidebar.vue`

Fixed left navigation with brand header, nav links, and user footer.

| Property | Value |
|----------|-------|
| Width | `260px` |
| Background | `#064E3B` |
| Active link | `#22C55E` background, white text |
| Inactive link | `rgba(255,255,255,0.8)` text |
| Icons | Custom inline SVGs (20×20) |

**Nav links** use `router-link` with `active` class based on `$route.path.startsWith('/path')`.

**To add a new nav item:** insert a new `router-link` inside `.sidebar-nav` with an SVG icon.

### `Navbar.vue`

Sticky top bar showing the current page title and today's date.

| Property | Value |
|----------|-------|
| Height | `64px` |
| Background | White |
| Border | `1px solid #e5e7eb` |
| Page title mapping | Computed from `route.name` |

**To add a new page title:** add an entry to the `titles` object in the `pageTitle` computed property.

---

## Page Patterns

### List Page Pattern (`*List.vue`)

Every list view follows the same structure:

```
v-container (fluid, pa-4 pa-md-6)
├── Header bar
│   ├── Title + subtitle
│   └── "New" button (primary, mdi-plus)
├── Search bar (fs-search utility)
│   └── v-text-field inside v-sheet (#E8F5E9 background)
├── Data table
│   ├── v-data-table with custom cell templates
│   ├── Status chips (tonal, color-mapped)
│   ├── Action buttons (edit + delete)
│   └── Empty state with icon
├── Delete confirmation dialog
│   └── v-dialog with title, text, Cancel + Delete buttons
└── Error snackbar (top, 4s timeout)
```

**Table header style** (applied via `:deep()`):
- Background: `#E8F5E9`
- Text: `#1B5E20`, `0.75rem`, uppercase, `letter-spacing: 0.5px`
- Hover row: `#F1F8E9`

**Status color mapping** (chip `variant="tonal"`, `size="x-small"`):

| Domain | Status | Color |
|--------|--------|-------|
| Tree | PLANTED | `info` |
| Tree | GROWING | `success` |
| Tree | MATURE | `primary` |
| Tree | NEEDS_CARE | `warning` |
| Tree | REMOVED | `error` |
| Health | EXCELLENT | `success` |
| Health | GOOD | `primary` |
| Health | FAIR | `warning` |
| Health | POOR / CRITICAL | `error` |
| User | Active | `success` |
| User | Inactive | `error` |

### Form Page Pattern (`*Form.vue`)

Every form follows the same structure:

```
v-container (fluid, pa-4 pa-md-6)
├── Header bar
│   ├── Back arrow button
│   └── Title + subtitle (dynamic for create/edit)
├── v-card (elevation-1, rounded-lg, pa-4 pa-md-6)
│   └── v-form (ref="formRef", @submit.prevent)
│       ├── v-row dense (2-column on sm+, 1-column on mobile)
│       │   └── v-col (cols="12" sm="6" or sm="4")
│       │       └── v-text-field / v-select / v-textarea
│       ├── v-alert (error display, closable)
│       └── Action buttons (Cancel + Submit)
```

**Form conventions:**
- Inputs: `variant="outlined"`, `density="compact"`, `color="primary"`, `hide-details="auto"`
- Required fields: `:rules="[rules.required]"`
- Selects: `item-title`, `item-value` mapped from store data
- Error handling: `serverErrors` reactive object maps backend `details` to `:error-messages`

**To add a new form field:**
1. Add property to the `form` reactive object.
2. Add a `v-col` with the appropriate input component.
3. Add `:error-messages="serverErrors.fieldName ? [serverErrors.fieldName] : []"`.

---

## State Management

### Store Conventions

All stores follow this pattern:

```js
state: () => ({
  items: [],          // List data
  currentItem: null,  // Single item for edit
  loading: false,     // Global loading flag
  error: null,        // Error message string
})
```

**Fetch actions:**
- Set `loading = true`, `error = null`
- On success: populate data
- On error: set `error = err.message`
- Always: `loading = false` in `finally`

**Mutating actions** (create/update/delete):
- Return `{ success: true }` on success
- Return `{ success: false, error: err }` on failure
- The component checks `result.success` and maps `result.error.details` to `serverErrors`

### Auth Store (`stores/auth.js`)

| State | Type | Description |
|-------|------|-------------|
| `user` | Object | Parsed from `localStorage` on init |
| `token` | String | JWT from `localStorage` |
| `loading` | Boolean | Login/register in progress |
| `error` | String | Last auth error message |

**Getters:** `isAuthenticated`, `isAdmin`, `username`, `fullName`

**Actions:** `login(credentials)`, `register(data)`, `logout()`

---

## API & Error Handling

### Axios Setup (`api/axios.js`)

- Base URL: `http://localhost:8080`
- Request interceptor: injects `Authorization: Bearer <token>`
- Response interceptor: converts backend `ErrorResponse` into `ApiError`

### `ApiError` Class

Properties:
- `status` — HTTP status code
- `errorCode` — Backend error code (e.g., `ERR_101`)
- `message` — Human-readable message
- `path` — Request path
- `details` — Field-level validation errors (`Record<string, string>`)

Methods:
- `isUnauthorized()`, `isForbidden()`, `isNotFound()`, `isConflict()`, `isValidationError()`
- `getFieldErrors()`

### Error Utilities (`utils/errorHandler.js`)

| Function | Purpose |
|----------|---------|
| `getErrorMessage(err)` | Safe message extraction |
| `getFieldErrors(err)` | Extract `details` map |
| `getFieldError(err, fieldName)` | Get single field error |
| `buildServerErrors(err)` | Format for Vuetify `:error-messages` |

### Backend Error Codes

| Code | Meaning | HTTP Status |
|------|---------|-------------|
| `ERR_001` | Internal server error | 500 |
| `ERR_002` | Bad request | 400 |
| `ERR_003` | Validation failed | 400 |
| `ERR_101` | Resource not found | 404 |
| `ERR_102` | Duplicate resource | 409 |
| `ERR_201` | Authentication failed | 401 |
| `ERR_202` | Invalid credentials | 401 |
| `ERR_203` | Access denied | 403 |
| `ERR_301` | Business rule violation | 400 |

---

## Routing

### Route Structure

```
/login                    → LoginView (public)
/                         → HomeView (auth)
/trees                    → TreeList
/trees/new                → TreeForm (create mode)
/trees/:id/edit           → TreeForm (edit mode)
/species                  → SpeciesList
/species/new              → SpeciesForm
/species/:id/edit         → SpeciesForm
/users                    → UserList
/users/new                → UserForm
/users/:id/edit           → UserForm
/roles                    → RoleList
/roles/new                → RoleForm
/roles/:id/edit           → RoleForm
```

### Auth Guards

- `meta.public` — accessible without login (redirects to `/` if already authenticated)
- `meta.requiresAuth` — redirects to `/login` if no token

### Adding a New Resource

1. **Create views:** `src/views/<resource>/<Resource>List.vue` and `<Resource>Form.vue`
2. **Add routes** in `src/router/index.js`:
   ```js
   {
     path: '<resource>',
     name: '<Resource>List',
     component: () => import('../views/<resource>/<Resource>List.vue'),
   },
   {
     path: '<resource>/new',
     name: '<Resource>New',
     component: () => import('../views/<resource>/<Resource>Form.vue'),
   },
   {
     path: '<resource>/:id/edit',
     name: '<Resource>Edit',
     component: () => import('../views/<resource>/<Resource>Form.vue'),
   }
   ```
3. **Add nav link** in `src/components/Sidebar.vue`
4. **Add page title** in `src/components/Navbar.vue`
5. **Create store** in `src/stores/<resource>.js`
6. **Add API endpoints** in `src/api/index.js`

---

## How To Modify

### Change the Primary Color

Edit `src/plugins/vuetify.js`:

```js
const forestGreen = {
  dark: false,
  colors: {
    primary: '#YOUR_COLOR',
    // ...
  },
}
```

Also update hard-coded colors in:
- `Sidebar.vue` (`#064E3B`, `#22C55E`)
- `HomeView.vue` (`#064E3B`, `#22C55E`)
- `Navbar.vue` (`#064E3B`)
- List views table headers (`#1B5E20`, `#E8F5E9`)

### Adjust Sidebar Width

1. `Sidebar.vue`: `.sidebar { width: 260px; }`
2. `AppLayout.vue`: `.main-content { margin-left: 260px; }`

### Add a New Dashboard Stat Card

In `HomeView.vue`:
1. Add a new property to the `stats` computed object.
2. Copy a `.stat-card` block in the template.
3. Create a new `.stat-icon` class with background/text colors.

### Change Table Pagination

In any `*List.vue`, adjust:
```html
<v-data-table items-per-page="10" ...>
```

### Add Form Validation Rules

In any `*Form.vue`, extend the `rules` object:
```js
const rules = {
  required: (v) => !!v || 'Required',
  email: (v) => /.+@.+\..+/.test(v) || 'Invalid email',
  minLength: (v) => !v || v.length >= 6 || 'Min 6 chars',
  positiveNumber: (v) => v > 0 || 'Must be positive',
}
```

Then apply: `:rules="[rules.required, rules.email]"`

### Customize the Login Page

All login styles are **scoped** inside `LoginView.vue` under `<style scoped>`.

Key sections:
- `.brand-panel` — left half (green background)
- `.form-panel` — right half (form card)
- `.scene` / `.mobile-scene` — decorative nature illustration
- Responsive breakpoints at `959px` and `1264px`

---

## Vuetify Component Defaults

Configured globally in `src/plugins/vuetify.js`:

```js
defaults: {
  VBtn:      { variant: 'elevated', rounded: 'lg' },
  VTextField: { variant: 'outlined', density: 'comfortable', rounded: 'lg' },
  VCard:     { rounded: 'xl', elevation: 4 },
}
```

Override per-component by passing props.
