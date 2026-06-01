# ForestStep Frontend — Design System & Component Guide

This document is a reference for the visual design system, component anatomy, and CSS patterns used throughout the ForestStep Vue frontend. Use it when modifying layouts, creating new pages, or adjusting the theme.

---

## 1. Visual Design Tokens

### 1.1 Color System

Colors are defined in two places. **Vuetify theme tokens** drive most UI components. **Hard-coded hex values** are used in custom scoped styles for the sidebar, dashboard, login page, and table headers.

#### Vuetify Theme (`src/plugins/vuetify.js`)

```js
const forestGreen = {
  dark: false,
  colors: {
    background: '#F1F8E9',
    surface:    '#FFFFFF',
    primary:    '#2E7D32',
    secondary:  '#81C784',
    accent:     '#43A047',
    error:      '#C62828',
    info:       '#0288D1',
    success:    '#2E7D32',
    warning:    '#F9A825',
    'on-primary':    '#FFFFFF',
    'on-secondary':  '#1B5E20',
    'on-background': '#1B5E20',
    'on-surface':    '#1B5E20',
  },
}
```

#### Hard-coded Custom Colors

These appear in scoped `<style>` blocks and must be updated manually if you change the theme:

| Hex | Name | Files |
|-----|------|-------|
| `#064E3B` | Deep Forest | `Sidebar.vue` (bg), `HomeView.vue` (banner bg), `Navbar.vue` (title text) |
| `#22C55E` | Bright Green | `Sidebar.vue` (active link, brand icon, avatar), `HomeView.vue` (decoration, stat icon bg) |
| `#1B5E20` | Dark Green | `LoginView.vue` (brand panel), table headers (`text` color) |
| `#E8F5E9` | Light Green | `TreeList.vue`, `UserList.vue`, etc. (table header bg, search bar bg) |
| `#F1F8E9` | Pale Green | `LoginView.vue` (form panel bg) |
| `#F0FDF4` | Mint | `AppLayout.vue` (page bg) |
| `#F9FAFB` | Cool Gray | `HomeView.vue` (tree item bg) |
| `#6B7280` | Gray | `HomeView.vue` (labels, meta text) |
| `#111827` | Near Black | `HomeView.vue` (stat value, card title) |

### 1.2 Typography Scale

| Name | Size | Weight | Line-height | Usage |
|------|------|--------|-------------|-------|
| Display | `1.75rem` | 700 | 1.2 | Dashboard welcome heading |
| H1 | `1.25rem` | 700 | 1.3 | Navbar page title |
| H2 | `1rem` | 600 | 1.4 | Card section headers, stat labels |
| Body | `0.875rem` | 400 | 1.5 | General text, table cells |
| Caption | `0.75rem` | 400 | 1.4 | Meta text, chip text, badges |
| Stat | `1.5rem` | 700 | 1.2 | Dashboard stat numbers |

Base font: `Roboto, system-ui, sans-serif` (set in `style.css` on `html, body`).

### 1.3 Spacing Scale

| Name | Value | Tailwind Equiv | Common Use |
|------|-------|----------------|------------|
| `xs` | `4px` | `1` | Chip padding, tiny gaps |
| `sm` | `8px` | `2` | Button group gaps |
| `md` | `12px` | `3` | List item padding, form row gaps |
| `lg` | `16px` | `4` | Grid gaps, card margins |
| `xl` | `20px` | `5` | Card internal padding |
| `2xl`| `24px` | `6` | Page padding, banner padding |
| `3xl`| `32px` | `8` | Large section spacing |

Vuetify utility classes used: `pa-4`, `pa-md-6`, `ma-4`, `gap-2`, `mb-4`, `mt-3`.

### 1.4 Border Radius Scale

| Token | Value | Elements |
|-------|-------|----------|
| `sm` | `6px` | Chips, badges |
| `md` | `8px` | Buttons (default), inputs, dialogs, form cards, nav links, tree items |
| `lg` | `12px` | Cards (default), stat cards, stat icons |
| `xl` | `16px` | Welcome banner |
| `full` | `50%` | Avatars |

### 1.5 Shadow System

| Level | Value | Usage |
|-------|-------|-------|
| 0 | none | Flat elements |
| 1 | `0 1px 3px rgba(0,0,0,0.05)` | Stat cards, section cards, table card |
| 4 | `0 4px 16px rgba(0,0,0,0.15)` | Mobile login card |
| 8 | `0 8px 32px rgba(0,0,0,0.2)` | Desktop login card, scene decoration |

---

## 2. Layout System

### 2.1 App Shell (`AppLayout.vue`)

```
┌─────────────────────────────────────────────┐
│  Sidebar (260px, fixed)                     │
│  ┌───────────────────────────────────────┐  │
│  │  Navbar (64px, sticky)                │  │
│  ├───────────────────────────────────────┤  │
│  │                                       │  │
│  │  Page Content (router-view)           │  │
│  │  padding: 24px                        │  │
│  │  background: #F0FDF4                  │  │
│  │                                       │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

**CSS:**
```css
.app-layout {
  display: flex;
  min-height: 100vh;
  background: #f0fdf4;
}
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 260px;  /* MUST match sidebar width */
}
.page-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}
```

### 2.2 Sidebar Anatomy (`Sidebar.vue`)

```
┌────────────────────────────┐
│  [icon] ForestStep         │  ← brand (padding: 24px)
├────────────────────────────┤
│  🏠 Home                   │
│  🌳 Trees          active  │  ← nav links (padding: 12px 16px)
│  🍃 Species                │
│  👥 Users                  │
│  🛡️ Roles                  │
├────────────────────────────┤
│  [AB] Alice Bob            │  ← user info (padding: 16px)
│  [→] Logout                │
└────────────────────────────┘
```

**Active state:**
```css
.nav-link.active {
  background: #22c55e;
  color: white;
}
```

**Hover state:**
```css
.nav-link:hover {
  background: rgba(255,255,255,0.1);
  color: white;
}
```

### 2.3 Navbar Anatomy (`Navbar.vue`)

```
┌────────────────────────────────────────────────────────┐
│  Tree Management              Monday, June 1, 2026      │
│  (1.25rem / 700 / #064E3B)   (0.875rem / #6B7280)     │
└────────────────────────────────────────────────────────┘
```

**Responsive:** Always visible, `position: sticky; top: 0`.

---

## 3. Component Anatomy

### 3.1 Stat Card (HomeView)

```
┌──────────────────────────┐
│  [icon]      42          │
│  (48px)      Total Trees │
│  bg:#DCFCE7  (1.5rem)    │
│  color:#16A34A           │
└──────────────────────────┘
```

**Structure:**
```html
<div class="stat-card">
  <div class="stat-icon trees-icon"><svg>...</svg></div>
  <div class="stat-info">
    <span class="stat-value">42</span>
    <span class="stat-label">Total Trees</span>
  </div>
</div>
```

**CSS:**
```css
.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
.stat-icon {
  width: 48px; height: 48px;
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
}
.trees-icon { background: #dcfce7; color: #16a34a; }
```

### 3.2 List Page Header

```
┌────────────────────────────────────────────────────────┐
│  Trees                        [+ New Tree]             │
│  Manage registered trees                               │
└────────────────────────────────────────────────────────┘
```

**Pattern (used in all *List.vue):**
```html
<div class="d-flex flex-wrap align-center justify-space-between mb-4">
  <div>
    <h2 class="text-h5 font-weight-bold text-primary">Trees</h2>
    <p class="text-body-2 text-medium-emphasis">Manage registered trees</p>
  </div>
  <v-btn color="primary" prepend-icon="mdi-plus" @click="goToNew">
    New Tree
  </v-btn>
</div>
```

### 3.3 Search Bar

```
┌────────────────────────────────────────────────────────┐
│ 🔍  Search by registration number, species or owner...  │
│     (background: #E8F5E9, rounded-lg)                   │
└────────────────────────────────────────────────────────┘
```

**Pattern:**
```html
<v-sheet class="mb-4 d-flex align-center px-4 py-2"
         color="#E8F5E9" rounded="lg" elevation="0">
  <v-icon icon="mdi-magnify" color="primary" size="18" class="mr-2" />
  <v-text-field v-model="search" placeholder="..."
               variant="plain" density="compact"
               hide-details clearable single-line
               color="primary" class="fs-search" />
</v-sheet>
```

The `.fs-search` class limits max-width to `420px` on desktop (defined in `style.css`).

### 3.4 Data Table

**Header style (deep selector):**
```css
:deep(.tree-table thead th) {
  font-weight: 700 !important;
  color: #1B5E20 !important;
  background-color: #E8F5E9 !important;
  font-size: 0.75rem !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
```

**Cell templates:**
- Status → `v-chip` with `color` mapped from status
- Actions → two icon buttons (`mdi-pencil`, `mdi-delete`)
- Empty → centered icon + text

### 3.5 Form Card

```
┌────────────────────────────────────────────────────────┐
│  ← New Tree                                            │
│  Register a new tree                                   │
├────────────────────────────────────────────────────────┤
│  Species *        │  Owner *                            │
│  [Select ▼]     │  [Select ▼]                         │
│  ─────────────────────────────────────────────────────  │
│  Planted Date     │  Location                           │
│  [YYYY-MM-DD]    │  [Park Avenue]                      │
├────────────────────────────────────────────────────────┤
│  [⚠️ Error message here]                               │
├────────────────────────────────────────────────────────┤
│                              [Cancel]  [Create Tree]   │
└────────────────────────────────────────────────────────┘
```

**Conventions:**
- Container: `v-container fluid class="pa-4 pa-md-6"`
- Card: `v-card elevation="1" rounded="lg" class="pa-4 pa-md-6"`
- Grid: `v-row dense` → `v-col cols="12" sm="6"`
- Inputs: `variant="outlined" density="compact" color="primary" hide-details="auto"`
- Buttons: Cancel (`variant="outlined"`), Submit (`color="primary"`)

### 3.6 Delete Confirmation Dialog

```
┌────────────────────────────────────┐
│  ⚠️ Delete Tree                    │
├────────────────────────────────────┤
│  Are you sure you want to delete   │
│  tree FS-2024-001?                 │
│  This action cannot be undone.     │
├────────────────────────────────────┤
│              [Cancel]  [Delete]    │
└────────────────────────────────────┘
```

**Pattern:**
```html
<v-dialog v-model="deleteDialog" max-width="380" persistent>
  <v-card rounded="lg">
    <v-card-title class="text-h6 font-weight-bold text-error">
      <v-icon icon="mdi-alert-circle" size="22" class="mr-2" />
      Delete Tree
    </v-card-title>
    <v-card-text>...confirmation text...</v-card-text>
    <v-card-actions>
      <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
      <v-btn color="error" variant="elevated" @click="handleDelete">
        Delete
      </v-btn>
    </v-card-actions>
  </v-card>
</v-dialog>
```

### 3.7 Error Snackbar

```html
<v-snackbar v-model="treeStore.error" color="error" timeout="4000" location="top">
  {{ treeStore.error }}
  <template #actions>
    <v-btn variant="text" size="small" @click="treeStore.error = null">Close</v-btn>
  </template>
</v-snackbar>
```

---

## 4. Status & Color Mapping Reference

### 4.1 Tree Status Chips

| Status | Vuetify Color | Hex (scoped) |
|--------|---------------|--------------|
| PLANTED | `info` | `#dbeafe` bg, `#1d4ed8` text |
| GROWING | `success` | `#dcfce7` bg, `#15803d` text |
| MATURE | `primary` | `#f3e8ff` bg, `#7e22ce` text |
| NEEDS_CARE | `warning` | `#fef3c7` bg, `#b45309` text |
| REMOVED | `error` | `#fee2e2` bg, `#dc2626` text |

### 4.2 Health Status

| Health | Chip Color | Badge BG |
|--------|------------|----------|
| EXCELLENT | `success` | `#22c55e` |
| GOOD | `primary` | `#22c55e` |
| FAIR | `warning` | `#f59e0b` |
| POOR | `error` | `#ef4444` |
| CRITICAL | `error` | `#ef4444` |

### 4.3 User Active Status

| State | Chip Color |
|-------|------------|
| Active | `success` |
| Inactive | `error` |

---

## 5. Responsive Breakpoints

The project uses **Vuetify's breakpoint system** (`xs`, `sm`, `md`, `lg`, `xl`) and a few custom media queries.

### Vuetify Breakpoints

| Name | Width | Classes |
|------|-------|---------|
| `xs` | < 600px | `cols="12"` |
| `sm` | ≥ 600px | `sm="6"`, `sm="4"` |
| `md` | ≥ 960px | `d-none d-md-flex`, `d-md-none` |
| `lg` | ≥ 1280px | — |
| `xl` | ≥ 1920px | — |

### Custom Media Queries

| File | Breakpoint | Effect |
|------|-----------|--------|
| `HomeView.vue` | `max-width: 1024px` | Stats grid → 2 columns, dashboard → 1 column |
| `HomeView.vue` | `max-width: 640px` | Stats grid → 1 column |
| `LoginView.vue` | `max-width: 1264px` | Brand panel padding reduces, scene shrinks |
| `LoginView.vue` | `max-width: 959px` | Switches to mobile stacked layout |

---

## 6. Form Patterns

### 6.1 Create vs Edit Mode

All forms are **shared** between create and edit via route params:

```js
const isEdit = computed(() => !!route.params.id)
const itemId = computed(() => route.params.id)
```

**Dynamic title:**
```html
<h2>{{ isEdit ? 'Edit Tree' : 'New Tree' }}</h2>
<p>{{ isEdit ? 'Update tree details' : 'Register a new tree' }}</p>
```

**Dynamic action:**
```js
const result = isEdit.value
  ? await treeStore.updateTree(itemId.value, payload)
  : await treeStore.createTree(payload)
```

### 6.2 Validation Rules Object

```js
const rules = {
  required: (v) => !!v || 'Required',
  email: (v) => /.+@.+\..+/.test(v) || 'Invalid email',
  minLength: (v) => !v || v.length >= 6 || 'Min 6 chars',
}
```

Apply: `:rules="[rules.required, rules.email]"`

### 6.3 Server-side Field Errors

```js
const serverErrors = reactive({})

const clearServerErrors = () => {
  Object.keys(serverErrors).forEach((key) => delete serverErrors[key])
}

const handleSubmit = async () => {
  clearServerErrors()
  const result = await treeStore.createTree(payload)
  if (!result.success && result.error?.details) {
    Object.assign(serverErrors, result.error.details)
  }
}
```

Bind to input:
```html
<v-text-field
  :error-messages="serverErrors.username ? [serverErrors.username] : []"
/>
```

### 6.4 Conditional Payload Cleanup

Remove empty/null values before sending:
```js
const payload = { ...form }
if (!payload.plantedDate) delete payload.plantedDate
if (!payload.latitude) delete payload.latitude
```

---

## 7. Iconography

### 7.1 Material Design Icons (MDI)

Used via `prepend-inner-icon`, `append-inner-icon`, `icon` props on Vuetify components.

**Common icons:**

| Icon | Usage |
|------|-------|
| `mdi-plus` | Create new button |
| `mdi-pencil` | Edit action |
| `mdi-delete` | Delete action |
| `mdi-magnify` | Search bar |
| `mdi-arrow-left` | Back button |
| `mdi-content-save` | Save button |
| `mdi-alert-circle` | Dialog warning |
| `mdi-leaf` | Species / Tree |
| `mdi-account` | Owner / User |
| `mdi-shield-account` | Roles |
| `mdi-calendar` | Date fields |
| `mdi-map-marker` | Location |
| `mdi-crosshairs-gps` | Coordinates |
| `mdi-arrow-expand-vertical` | Height |
| `mdi-heart-pulse` | Health |
| `mdi-information` | Status |
| `mdi-note-text` | Notes |
| `mdi-email` | Email field |
| `mdi-lock` | Password field |
| `mdi-phone` | Phone field |
| `mdi-flask` | Scientific name |
| `mdi-earth` | Native region |
| `mdi-timer` | Lifespan |
| `mdi-pine-tree` | App logo |
| `mdi-login` | Sign in button |

### 7.2 Custom SVG Icons

Used in `Sidebar.vue` and `HomeView.vue` as inline SVGs:
- `stroke="currentColor"`
- `stroke-width="2"`
- `fill="none"`
- Size controlled by container CSS (`width: 20px; height: 20px`)

---

## 8. Animation & Transition Patterns

### 8.1 Vuetify Built-in

- `v-dialog` — built-in scale + fade transition
- `v-snackbar` — slide from top/bottom
- `v-data-table` — hover row highlight (`background` transition)

### 8.2 Custom CSS Transitions

| Element | Transition |
|---------|-----------|
| `.nav-link` | `all 0.2s` (bg + color) |
| `.tree-item` | `background 0.2s` |
| `.logout-btn` | `background 0.2s` |
| `.health-fill` | `width 0.5s ease` |
| `.view-all` | `text-decoration` on hover |

---

## 9. File Naming Conventions

| Type | Pattern | Example |
|------|---------|---------|
| View (list) | `{Resource}List.vue` | `TreeList.vue` |
| View (form) | `{Resource}Form.vue` | `TreeForm.vue` |
| Store | `{resource}s.js` | `trees.js` |
| API group | `{resource}Api` | `treeApi` |
| Store hook | `use{Resource}Store` | `useTreeStore` |
| Route name (list) | `{Resource}List` | `TreeList` |
| Route name (new) | `{Resource}New` | `TreeNew` |
| Route name (edit) | `{Resource}Edit` | `TreeEdit` |

---

## 10. Checklist for Adding a New Feature

### 10.1 Backend API exists?
- [ ] Add endpoints to `src/api/index.js`

### 10.2 State management
- [ ] Create `src/stores/{resource}s.js` following existing store pattern
- [ ] Export `{resource}Api` from `src/api/index.js`

### 10.3 Views
- [ ] Create `src/views/{resource}/{Resource}List.vue`
- [ ] Create `src/views/{resource}/{Resource}Form.vue`
- [ ] Copy list/form patterns from existing views

### 10.4 Routing
- [ ] Add 3 routes in `src/router/index.js` (list, new, edit)
- [ ] Use lazy loading: `() => import('../views/{resource}/{Resource}List.vue')`

### 10.5 Navigation
- [ ] Add nav link in `src/components/Sidebar.vue`
- [ ] Add page title mapping in `src/components/Navbar.vue`

### 10.6 Dashboard (optional)
- [ ] Add stat card to `HomeView.vue`
- [ ] Fetch data in `onMounted`

---

## 11. Common Modifications

### Change sidebar color
```css
/* Sidebar.vue */
.sidebar { background: #YOUR_COLOR; }
```

### Change primary button style
```js
// vuetify.js
defaults: {
  VBtn: {
    variant: 'elevated',  // or 'flat', 'outlined', 'text'
    rounded: 'lg',        // or 'sm', 'md', 'xl', 'pill'
    color: 'primary',
  },
}
```

### Change table rows per page
```html
<v-data-table items-per-page="20" ...>
```

### Add a new form validation rule
```js
const rules = {
  positive: (v) => v > 0 || 'Must be positive',
  phone: (v) => /^\+?[\d\s-]+$/.test(v) || 'Invalid phone',
}
```

### Change the login background scene colors
Search `LoginView.vue` scoped styles for color hex values in `.scene`, `.sun`, `.mountain`, `.ground`, `.foliage`, `.trunk` classes.
