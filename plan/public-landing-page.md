# Public Landing Page + Sign Up Flow

## Context

Today the ForestStep frontend has no public surface. The root path `/` is gated by `authGuard`, so an unauthenticated visitor is bounced straight to `/login`. The login page itself is functional but feels like an admin tool — a single 400px card on a forest background with no marketing content. The backend already supports registration via `POST /api/auth/register` (returning a JWT so the user is auto-logged in), but the frontend doesn't expose a `register()` method or a signup form anywhere.

The user wants a proper public landing page inspired by sites like Tree-Nation / Ecosia / Ecosia, hosted at the root host path, with **Sign In** and **Sign Up** CTAs. After successful signup, the user is auto-logged in and routed to the user home (since newly-registered users only have the `USER` role).

The pre-existing bug where `AuthService.login` typed the response as `{ token } & User` (and the backend actually returns a flat `AuthResponseDto` with `userId` not `id`) has been working only because the user.id field is rarely consumed. To support registration cleanly, we should add a `register()` method to `AuthService` that normalizes the response into a proper `User` shape, and we should fix the `login()` method's typing at the same time.

## Decisions locked in

- **Layout:** Hero + features + footer. Inspired by Tree-Nation / Ecosia — top nav, tall hero, 3 feature cards, 'How it works' 3-step strip, forest image strip, footer.
- **Auth routes:** `/signin` and `/signup` as separate public routes. The hero buttons navigate to them.
- **Post-signup:** Auto-login using the JWT returned by `/api/auth/register`, then route to `/` (which renders the user home for new USER-only accounts).
- **Public surface:** A new `PublicLayoutComponent` wraps `/`, `/signin`, `/signup` and renders a top-nav + page content + footer. No sidebar. No `authGuard`.
- **Authentication boundary:** All three public routes are public. `authGuard` is removed from the top-level `''` parent route and re-applied to the inner authenticated children only (or kept on the parent and explicit `canActivate: []` on the new public routes — see Routing section).
- **Backend changes:** None required. `/api/auth/register` already exists and returns the JWT. We'll just wire to it from the frontend.
- **Theme:** Forest green palette already in use. The landing page uses the **admin** green palette (`#064E3B`, `#22C55E`, `#F1F8E9`) for brand consistency. We will NOT use the user-panel gradient here — that's reserved for the authenticated user experience.

## Files to create

| Path | Purpose |
|---|---|
| `src/app/views/landing/landing.component.ts` | The public landing page (hero, features, how-it-works, forest strip, footer). |
| `src/app/views/landing/landing.component.html` | Template. |
| `src/app/views/landing/landing.component.scss` | Local styles. |
| `src/app/layout/public-layout.component.ts` | Public shell: top nav (with Sign In / Sign Up / language switch) + `<router-outlet>` + footer. |
| `src/app/layout/public-layout.component.html` | Public shell template. |
| `src/app/layout/public-layout.component.scss` | Public shell styles. |
| `src/app/auth/signup.component.ts` | Standalone signup form (username, email, password, fullName, phoneNumber, address). Mirrors LoginComponent structure. |
| `src/app/auth/signup.component.html` | Signup form template. |
| `src/app/auth/signup.component.scss` | Signup form styles. Mirrors login.component.scss. |

## Files to modify

### Frontend

- `src/app/auth/auth.service.ts` — add a `register(credentials)` method that POSTs `/api/auth/register`, normalizes the flat `AuthResponseDto` into a proper `User` shape (`userId` → `id`), stores token + user in localStorage and BehaviorSubjects, and returns an `Observable<void>`. Also fix the existing `login()` typing to use the same normalization so both methods share one code path.
- `src/app/app.routes.ts` — add a new top-level public group: `path: ''`, `component: PublicLayoutComponent`, no guard, children: `''` → `LandingComponent`, `'signin'` → `LoginComponent`, `'signup'` → `SignupComponent`. Move the existing `''` → `AppLayoutComponent` (and all its children) to `path: 'app'` (a new authenticated segment) — or, alternatively, keep the route structure flat and use guard placement carefully. **Recommended approach: keep things flat. Make `/` public, and apply `authGuard` only to the inner authenticated children.** Concretely: change the top-level structure so `''` is the public layout, and a new `path: 'app'` hosts the authenticated shell. Update the logout flow (`auth.service.ts` and the navbar) to navigate to `''` instead of `'/login'`. The login form's post-success navigation already goes to `''`, which now means "landing" — but since the user is now authenticated, we want it to redirect to the app. So on login success, if already authenticated, navigate to `/app` (or keep navigating to `''` and have `''` redirect to `/app` when authed — see below).
- `src/app/app.component.html` — delete the dead boilerplate. The inline template in `app.component.ts` already overrides it, so this is just cleanup. Optional.
- `src/assets/i18n/en.json` and `src/assets/i18n/my.json` — add new keys (symmetric): `landing.*` (nav.signin, nav.signup, hero.title, hero.subtitle, hero.ctaPrimary, hero.ctaSecondary, features.trackTrees.title/desc, features.browseSpecies.title/desc, features.manage.title/desc, howItWorks.title, howItWorks.step1.title/desc, howItWorks.step2.title/desc, howItWorks.step3.title/desc, forest.strip.caption, footer.copyright, footer.tagline), `signup.*` (title, subtitle, username, email, password, fullName, phoneNumber, address, submit, haveAccount, signInLink, usernameRequired, emailRequired, emailInvalid, passwordRequired, passwordMinLength, fullNameRequired, registrationFailed, passwordHint).

### No backend changes

`/api/auth/register` already returns a JWT and the same flat `AuthResponseDto`. We just need a frontend call site.

## Routing details

The cleanest restructure is:

```ts
// app.routes.ts
[
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      { path: '', component: LandingComponent },
      { path: 'signin', component: LoginComponent },
      { path: 'signup', component: SignupComponent },
    ],
  },
  {
    path: 'app',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', loadComponent: () => import('./views/user-home/home-router.component').then(m => m.HomeRouterComponent) },
      { path: 'trees', loadChildren: () => TREES_ROUTES, canActivate: [roleGuard(['ROLE_ADMIN'])] },
      { path: 'species', loadChildren: () => SPECIES_ROUTES, canActivate: [roleGuard(['ROLE_ADMIN'])] },
      { path: 'users', loadChildren: () => USERS_ROUTES, canActivate: [roleGuard(['ROLE_ADMIN'])] },
      { path: 'roles', loadChildren: () => ROLES_ROUTES, canActivate: [roleGuard(['ROLE_ADMIN'])] },
      { path: 'my-trees', loadComponent: () => import('./views/my-trees/my-trees.component').then(m => m.MyTreesComponent) },
      { path: 'my-trees/:id', loadComponent: () => import('./views/trees/tree-detail.component').then(m => m.TreeDetailComponent) },
    ],
  },
  { path: '**', redirectTo: '' },
]
```

**Implications to handle:**

- `LoginComponent.onSubmit()` already navigates to `''` on success. We need to change that to `'app'` so logged-in users go to the app, not the landing.
- `AuthService.logout()` already navigates to `'/login'`. Change to `'/'` (which now means the landing, but is also where `/signin` lives).
- The navbar's `pageTitle$` map hardcodes `Home` → `dashboard.welcomeBack`. With the new structure, the route's first segment is `'app'`, not `''`, so this still works. But if we want the inner `''` to keep working, the `routeName` computation should be `this.router.url.split('/')[1] || 'app'`.
- The home-router dispatcher (`HomeRouterComponent`) at `app/''` is unchanged.
- We should add a guard that **redirects authenticated users away from `/`, `/signin`, `/signup`** to `/app` — this is a UX nicety. Implemented as a `publicOnlyGuard` CanActivateFn that checks `localStorage.getItem('token')` and redirects to `/app` if present. Apply it to all three public children.

## PublicLayoutComponent behavior

- **Top nav** (sticky, white with subtle shadow on scroll): brand mark on the left (forest icon + "ForestStep" text, links to `''`), centered nav links (none for now — keep it minimal), and on the right: a language switch (using the same pattern as NavbarComponent — `languages = [{ code: 'en', ... }, { code: 'my', ... }]`) and a "Sign In" `mat-stroked-button` (links to `/signin`) + "Sign Up" `mat-raised-button color="primary"` (links to `/signup`). When the user is already authenticated, replace both buttons with a single "Go to app" `mat-raised-button` linking to `/app`.
- **Content area:** `<router-outlet />` rendering LandingComponent / LoginComponent / SignupComponent.
- **Footer:** simple 3-column layout — brand + tagline (left), product links (middle: "Home", "Sign In", "Sign Up" — these are public-only), copyright + version (right). Forest green text on a pale green (`#F1F8E9`) background.

## LandingComponent sections (top to bottom)

1. **Hero** (full-width, `#064E3B` forest-green background with subtle SVG leaf pattern overlay):
   - Eyebrow text: `'landing.hero.eyebrow'` ("Plant. Track. Grow.")
   - Headline (48px, white, bold): `'landing.hero.title'` ("Track every tree you've ever planted.")
   - Sub-headline (20px, 80% white): `'landing.hero.subtitle'` ("ForestStep helps you document, monitor, and grow your reforestation journey — one tree at a time.")
   - Two CTAs: "Sign Up Free" (`mat-raised-button color="accent"` → `/signup`) and "I already have an account" (`mat-stroked-button` with white border → `/signin`).
   - Right side: a decorative SVG illustration of a tree (no image asset needed; inline SVG with green/amber colors). OR a static forest scene using the existing `forest-bg.png` background image — reuse the asset.

2. **Features** (3-card grid on a white background, max-width 1200px centered, 80px vertical padding):
   - **Track Trees**: `park` icon, title, "Log every tree you plant with photos, GPS, and detailed health records."
   - **Browse Species**: `eco` icon, title, "Explore our catalog of tree species with scientific info and growth characteristics."
   - **Manage Your Forest**: `forest` icon, title, "Stay on top of maintenance, health updates, and growth milestones."

3. **How It Works** (`#F1F8E9` pale-green section, 80px vertical padding):
   - Section title: "How it works"
   - 3 steps in a row (collapses to 1 column on mobile): "Create your account" → "Register a tree" → "Watch your forest grow"
   - Each step has a numbered circle (1/2/3) on top, then a title, then a short description.

4. **Forest strip** (full-width image: the existing `/assets/forest-bg.png` with a `linear-gradient(rgba(6,78,59,0.5), rgba(6,78,59,0.5))` overlay, and centered white text "Join 1,000+ planters growing tomorrow's forests" with a final "Get Started" CTA → `/signup`).

5. **Footer** (rendered by PublicLayoutComponent, not LandingComponent, so it appears on all public routes):
   - Forest green background, pale text
   - 3 columns: brand + tagline | links (Home, Sign In, Sign Up) | copyright
   - Bottom row: language selector (for now, links to switch lang, not part of the navbar logic)

## SignupComponent

**Form group:**
```ts
this.signupForm = this.fb.group({
  username: ['', [Validators.required, Validators.maxLength(50)]],
  email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
  password: ['', [Validators.required, Validators.minLength(6)]],
  fullName: ['', [Validators.required, Validators.maxLength(100)]],
  phoneNumber: ['', [Validators.maxLength(20)]],  // optional
  address: ['', [Validators.maxLength(255)]],     // optional
});
```

Matches the backend's `RegisterRequestDto` field names exactly. `phoneNumber` not `phone` — important.

**Layout:** Mirrors `LoginComponent`:
- `min-height: 100vh` wrapper, forest background, centered 480px-max card
- `mat-card-title`: `'signup.title'` ("Create your account")
- `mat-card-subtitle`: `'signup.subtitle'` ("Start tracking your trees in minutes")
- 6 `mat-form-field appearance="outline"` fields
- Password field has a `mat-icon-button matSuffix` visibility toggle (like login) and a tiny hint below: "Must be at least 6 characters"
- A `.error-box` shown on API error with `err.message` (e.g. "Username already exists" or "Email already exists" — the backend throws `DuplicateResourceException` with friendly messages)
- "Create account" submit button (`mat-raised-button color="primary"`, 48px tall) — disabled while loading or form invalid
- A "Have an account? Sign in" footer link to `/signin`

**Submit flow:**
```ts
onSubmit() {
  if (this.signupForm.invalid) { this.signupForm.markAllAsTouched(); return; }
  this.loading = true;
  this.errorMessage = '';
  this.auth.register(this.signupForm.value).subscribe({
    next: () => this.router.navigate(['/app']),
    error: (err) => { this.errorMessage = err?.message || 'Registration failed'; this.loading = false; },
  });
}
```

## AuthService changes

Add a `register()` method and refactor the response normalization into a shared helper.

```ts
private normalizeAuthResponse(res: AuthResponse): { user: User; token: string } {
  const user: User = {
    id: (res as any).userId ?? (res as any).id,  // tolerate both shapes
    username: res.username,
    fullName: res.fullName,
    roles: Array.from(res.roles ?? []),
  };
  return { user, token: res.token };
}

register(payload: { username: string; email: string; password: string; fullName: string; phoneNumber?: string; address?: string }): Observable<void> {
  this._loading.next(true);
  this._error.next(null);
  return this.api.post<AuthResponse>('/api/auth/register', payload).pipe(
    tap((res) => {
      const { user, token } = this.normalizeAuthResponse(res);
      this._token.next(token);
      this._user.next(user);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    }),
    map(() => void 0),
    catchError((err) => {
      this._error.next(err instanceof ApiError ? err.message : 'Registration failed');
      return throwError(() => err);
    }),
    tap({ complete: () => this._loading.next(false) })
  );
}
```

And rewrite `login()` to use the same `normalizeAuthResponse` helper, which fixes the latent `userId` vs `id` issue. Also introduce an `AuthResponse` interface exported from the service so the type is shared.

## Translation keys (full list)

**`landing.*`** namespace:
- `eyebrow`, `title`, `subtitle`, `ctaPrimary` ("Sign Up Free"), `ctaSecondary` ("I already have an account")
- `features.title` ("Everything you need to grow a forest")
- `features.trackTrees.title`, `features.trackTrees.desc`
- `features.browseSpecies.title`, `features.browseSpecies.desc`
- `features.manage.title`, `features.manage.desc`
- `howItWorks.title`
- `howItWorks.step1.title`, `howItWorks.step1.desc`
- `howItWorks.step2.title`, `howItWorks.step2.desc`
- `howItWorks.step3.title`, `howItWorks.step3.desc`
- `forestStrip.caption`, `forestStrip.cta` ("Get Started")
- `footer.tagline`, `footer.links.home`, `footer.links.signin`, `footer.links.signup`, `footer.copyright`

**`signup.*`** namespace (in `auth.*` since it's a form):
- `title`, `subtitle`
- `username`, `email`, `password`, `fullName`, `phoneNumber` (optional), `address` (optional)
- `usernameRequired`, `emailRequired`, `emailInvalid`, `passwordRequired`, `passwordMinLength`, `fullNameRequired`
- `submit`, `haveAccount`, `signInLink`, `registrationFailed`, `passwordHint`

**`nav.*`** additions (reused by both public and authenticated navbars):
- `goToApp` ("Go to app")

Both `en.json` and `my.json` need the same set of keys. Burmese translations can use placeholder English for now (we'll translate properly in a follow-up) — actually, since the user explicitly uses Burmese in the existing i18n file, the user-facing Myanmar strings should be filled in too. We'll do a best-effort translation.

## Verification

```bash
cd /Users/zinbhonehtut/Documents/Projects/foreststep-frontend
ng build                       # must pass
ng serve                       # dev server on :4200
```

Manual click-through:

1. Visit `/` in an incognito window → landing page renders (hero, features, how-it-works, forest strip, footer).
2. Top-right shows "Sign In" and "Sign Up" buttons. Language switcher works.
3. Click "Sign Up" → navigate to `/signup`. Form renders. Empty submit shows validation errors. Try a weak password (3 chars) → "Password must be at least 6 characters" appears.
4. Submit valid form → POST to `/api/auth/register` succeeds, JWT stored, navigated to `/app`. The user home renders (because the new user only has the USER role).
5. Refresh → still authenticated; `authGuard` keeps the user in `/app`.
6. Click logout in the navbar → navigated to `/`. Landing page re-renders. Top-right shows "Go to app" instead of "Sign In / Sign Up" (since the token is still in localStorage — but logout cleared it, so it should show "Sign In / Sign Up" again).
7. Click "Sign In" → navigate to `/signin`. Enter wrong credentials → error box appears. Correct credentials → navigated to `/app`.
8. If you're already authenticated and you manually navigate to `/signin` or `/signup` → `publicOnlyGuard` redirects to `/app`.
9. If you're unauthenticated and you manually navigate to `/app` → `authGuard` redirects to `/` (or `/signin`? — let's say `/` so the user sees the landing first).
10. Verify all existing authenticated flows still work: `/app/trees`, `/app/species`, `/app/users`, `/app/roles`, `/app/my-trees`, `/app/my-trees/:id`, the role switch button, the view-mode persistence.
11. Verify the navbar's page-title map still works for the `/app/*` routes.
12. Burmese locale: switch language on the landing page → all text translates.
13. Mobile viewport (`< 960px`): hero stacks vertically, features collapse to 1 column, how-it-works stacks, nav collapses to language + the two buttons.

## What NOT to do

- Do NOT change the backend. The endpoint already exists and is tested.
- Do NOT redesign the existing LoginComponent. Only its `onSubmit()` navigation target changes (from `''` to `'app'`).
- Do NOT redesign the existing admin or user home pages.
- Do NOT add OAuth, social login, or email verification. Username/email/password is enough.
- Do NOT add a profile-completion wizard for newly-registered users. The signup form already captures the optional profile fields.
- Do NOT add a public "Browse trees" page. The user can sign in to use the existing app.
- Do NOT touch the `api.service.ts`, `auth.interceptor.ts`, or `api-error.model.ts` unless something genuinely blocks it.
- Do NOT add `localStorage.viewMode` reset on signup. Newly-registered users land on the admin-default; the user-home dispatcher will see `hasUserRole = true` and pick `UserHomeComponent` because new users have the USER role only.

## Critical files

Frontend
- `/Users/zinbhonehtut/Documents/Projects/foreststep-frontend/src/app/app.routes.ts`
- `/Users/zinbhonehtut/Documents/Projects/foreststep-frontend/src/app/auth/auth.service.ts`
- `/Users/zinbhonehtut/Documents/Projects/foreststep-frontend/src/app/auth/login.component.ts` (only the post-success navigation target changes)
- `/Users/zinbhonehtut/Documents/Projects/foreststep-frontend/src/app/auth/signup.component.{ts,html,scss}` (new)
- `/Users/zinbhonehtut/Documents/Projects/foreststep-frontend/src/app/layout/public-layout.component.{ts,html,scss}` (new)
- `/Users/zinbhonehtut/Documents/Projects/foreststep-frontend/src/app/views/landing/landing.component.{ts,html,scss}` (new)
- `/Users/zinbhonehtut/Documents/Projects/foreststep-frontend/src/app/layout/app-layout.component.ts` (only the navbar's pageTitle$ map needs a tweak for `/app` prefix)
- `/Users/zinbhonehtut/Documents/Projects/foreststep-frontend/src/assets/i18n/{en,my}.json`
- `/Users/zinbhonehtut/Documents/Projects/foreststep-frontend/src/app/auth/public-only.guard.ts` (new, optional)
