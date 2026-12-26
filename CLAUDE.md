# SaaS Core — Dashboard (React)

Context for Claude (and any developer) working in this repo. Read this before making changes.

## What this project is

The React admin dashboard for **SaaS Core**, a multi-tenant SaaS platform built by Ashwin.

- **This repo:** React dashboard (`saas-dashboard`)
- **Backend:** Laravel API in `Ash3131/Saas-core` (see its `CLAUDE.md` for API details)
- **Later phase:** React Native mobile app

**This is also a learning project.** Ashwin is an experienced Laravel engineer learning React from beginner level by building real dashboard features. **This repo is the current development focus.**

## How to work here (important)

- Explain React concepts at **beginner level**, with the *why* before the *how*.
- **Review Ashwin's code first**, point out what to change and why, and let him write it. Give a full implementation only when he asks or the concept is new.
- One concept at a time. Don't jump to advanced abstractions (context, custom hooks, state libraries) before the need is felt.
- **Don't add libraries** (router, axios, UI kits, etc.) without discussing first. Currently: `react`, `react-dom`, `react-router-dom` (added Dec 23).
- Keep state ownership clear; prefer reusable components as patterns repeat.
- Don't restart or restructure; continue from the existing code.

## Environment

| Item | Value |
|---|---|
| OS | Windows |
| Tooling | Vite 8, React 19, ESLint |
| Run | `npm run dev` |
| API base | `VITE_API_URL` in `.env` (git-ignored); copy `.env.example` to `.env` after cloning. Value: `http://127.0.0.1:8000/api` (backend via `php artisan serve`) |
| Branches | Work on `dev`; `main` is the stable branch |

## Current code

```
src/
├── main.jsx               # StrictMode + <BrowserRouter> around <App/>
├── api.js                 # apiFetch(path, options): VITE_API_URL, Bearer token, JSON body, error shape ({...data, status, message}).
│                          # On 401 with a token: clears localStorage and fires window event 'unauthorized' (App listens, no reload).
├── App.jsx                # owns search, page, token, user (token/user from localStorage); refreshes user via GET /profile on load;
│                          # filters nav items by permission; <Routes>: /login, and protected layout route with /dashboard, /users,
│                          # /activity-logs, /companies, /subscriptions, /cache-metrics, /settings; "/" redirects to /dashboard
├── index.css              # all styles. CSS variables in :root (navy sidebar, lime accent, pill buttons, rounded cards); dashboard classes start with dash-, logs- for Activity Logs
├── utils/
│   ├── format.js          # timeAgo(), errorText() (403 -> "No access", else "Unavailable")
│   └── permissions.js     # can(), hasRole(), canAssignRoles(), formatRole() helpers for role-based UI
├── components/
│   ├── Layout.jsx         # sidebar + header + <Outlet/>; page title looked up from the URL (PAGE_TITLES)
│   ├── ProtectedRoute.jsx # no token -> <Navigate to="/login">, else <Outlet/>
│   ├── Sidebar.jsx        # toggle, search input, nav items as <NavLink> (active style)
│   ├── Header.jsx         # page title, role badge, user name pill, Logout
│   ├── Login.jsx          # POST /login, saves token + user (roles + permissions) in localStorage, calls props.onLogin(token, user)
│   ├── UserForm.jsx       # one form for add and edit (props.user decides); optional role selector (User / Admin) and super-admin-only company selector (loads GET /companies); field errors + `general` error
│   ├── StatCard.jsx       # reusable number card (label, value, hint, loading, error, dark, small)
│   ├── SignupsChart.jsx   # CSS bar chart of signups per day (data from /dashboard/signups)
│   └── ActivityFeed.jsx   # recent audit log entries (data from /activity-logs) + "View all" link
└── pages/
    ├── Dashboard.jsx      # 5 requests via Promise.allSettled (each card/list has its own error); stat cards, recent users,
    │                      # notifications + "Mark all read", signups chart, activity feed, Refresh; user links/actions respect permissions
    ├── Users.jsx          # table + role badges, role filter (admin/super_admin), sorting, pagination, debounced search, AbortController, delete, edit/add form; hides buttons by permission and shows company selector only when a super admin creates/edits a non-super-admin user
    ├── ActivityLogs.jsx   # full audit log page: search/action/date filters (Apply/Clear), future dates disabled (max today), pagination, loading/error/empty states
    ├── CacheMetrics.jsx   # hit ratio, hits, misses, refresh (ignore-flag pattern in useEffect)
    └── Companies.jsx, Subscriptions.jsx, Settings.jsx   # "coming soon" placeholders (only /companies list exists for the user form)
```

State flow: `App` owns `search`/`setSearch`, `page`/`setPage`, `token` and `user`. Search and page are only used by Users, so they should move down into `Users` (planned). Dashboard gets `user` for the greeting and permission checks. `App` also refreshes `user` from `GET /profile` on load so `roles`/`permissions` stay fresh (and old `localStorage` data gets them). Callback props ("doorbells") tell a parent something happened: `onLogin`, `onSuccess`, `onCancel`, `onLogout`.

## Backend API essentials

- Auth: `Authorization: Bearer <token>` (Sanctum). Get a token from `POST /api/login` (`email`, `password`). `login`, `register` and `GET /profile` return `user` with `roles` (e.g. `["admin"]`) and `permissions` (e.g. `["view_users", "create_users"]`).
- Response format: `{ status, message, data, meta }`. Lists put pagination in `meta`: `current_page`, `last_page`, `per_page`, `total`.
- Users: `GET /users?search=&role=&sort_by=&sort_order=&per_page=&page=`, `GET /users/{id}`, `POST /users/store`, `PUT /users/{id}`, `DELETE /users/{id}`. Each needs the matching permission (`view_users`, `create_users`, `update_users`, `delete_users`). List rows include `roles` (e.g. `["admin"]`) and `company_id`. `store` and `update` accept an optional `role` (`admin` or `user`); only admins/super admins can change roles, nobody can change their own role, and `super_admin` accounts cannot be modified here. `company_id` is required on `store` for a super admin, optional on `update` to move a non-super-admin user; admins silently keep users in their own company and cannot change companies.
- Companies: `GET /companies` (super admin only) returns `data`: `[{ id, name }]` for the user form's company selector.
- Other: `GET /profile`, `POST /logout`, `GET /notifications` (meta.unread_count), `POST /notifications-read-all`, `GET /cache-metrics` (hit, miss, total, hit_ratio).
- Dashboard (added Dec 23, GET): `GET /dashboard/signups?days=7` (`data`: date, label, count; `meta`: days, total), `GET /activity-logs?per_page=&page=&search=&action=&from=YYYY-MM-DD&to=YYYY-MM-DD` (`data`: id, action, subject, label, actor, created_at). `action` is one of `created`, `updated`, `deleted`; search matches label/values, subject or actor name/email; date range is inclusive.
- Seed logins (password `123456`): `admin@saas.com` (super admin), `admin1@test.com`, `admin2@test.com` (company admins).
- New backend routes use POST by convention.

## Concepts covered so far

Components, JSX, props, `useState`, `useEffect`, controlled inputs, conditional rendering, lists and keys, Fetch API, bearer auth, `URLSearchParams`, loading and error states, `.catch` / `.finally`, `setTimeout` / `clearTimeout`, effect cleanup, debouncing, StrictMode double-invocation, AbortController, `response.ok` / throwing into `.catch`, ternary vs `if` (throw is a statement), multi-statement arrow functions `{ }`, `.then(success, failure)` pitfall, dependency arrays, optional chaining `?.`, lifting state up, keep state as low as possible, `disabled` + `||`, CSS flexbox / gap / :hover / :disabled, HTML tables, semantic tags, nested `.then` to read the error body (`throw data`), `key` to reset a component, callback props, early `return`, `localStorage` with `JSON.stringify`/`JSON.parse`, env variables (`import.meta.env.VITE_*`), a shared fetch helper (`api.js`), global 401 handling, CSS variables, React Router (`Routes`/`Route`, layout routes with `Outlet`, `NavLink`, `Link`, `Navigate`, `useLocation`), protected routes, `Promise.allSettled` (one failing request must not break the page), the `ignore` flag in effects, reusable components with props (`StatCard`), shared helper modules (`utils/format.js`, `utils/permissions.js`), custom window events (`unauthorized`), per-widget loading/empty/error states, role/permission-based rendering and route guards (`can(user, permission)`), draft form inputs vs applied filters, controlled `<select>` inputs, HTML input constraints (`min`/`max` on dates), custom-styled native controls (`appearance: none`, background SVG icons for select/date) with `accent-color`/`color-scheme`, horizontal scroll wrappers for wide tables.

## Current checkpoint and next steps

**Phase 1: finish request lifecycle in `Users.jsx`**
1. ✅ Debounce verified in Network tab (one request per pause)
2. ✅ `AbortController` cancels stale requests in effect cleanup (AbortError ignored; loading kept on when aborted)
3. ✅ `response.ok` check throws so 401/500 reach `.catch()`
4. Test rapid typing and slow responses (Slow 4G throttling)

**Phase 2: real dashboard**
1. ✅ Layout: sidebar | header + main (flexbox)
2. ✅ Users table with CSS
3. ✅ Pagination (Previous/Next, Page X of Y, `meta.total`; search resets page to 1)
4. ✅ Sorting (clickable headers with ▲▼; resets page to 1). Backend sort whitelist done (Dec 10)
5. ✅ Create / edit / delete users (one `UserForm`, add vs edit by `props.user`; form toggled by "Add user"; `key` resets the form; errors under fields)
6. ✅ Design polish, then a full UI redesign (Dec 21): navy sidebar, lime accent, pill buttons, large rounded cards, Inter font, styled login page. Mostly CSS only; logic untouched.

**Phase 3: auth and routing (done, Dec 23)**
1. ✅ Login, token + user in `localStorage`, real name in Header, Logout (`POST /logout`)
2. ✅ `api.js` helper; `.env` git-ignored, `.env.example` committed
3. ✅ Global 401 handling via the `unauthorized` window event (no page reload)
4. ✅ React Router: layout route, `ProtectedRoute`, clickable sidebar with active style, page titles from the URL
5. ⏭ Still open: revoke the leaked tokens `1|…`, `2|…`; move `search`/`page` state down into `Users`; sidebar search box only matters on the Users page

**Phase 4: SaaS features in the UI (started Dec 23)**
- ✅ Dashboard page (stat cards, recent users, notifications with mark-all-read, signups chart, activity feed)
- ✅ Cache Metrics page
- ✅ Activity Logs full page: paginated, filters (search, action, date from/to), linked from dashboard activity feed
- ✅ Roles & permissions in the dashboard: user payload includes roles/permissions; header shows role badge; sidebar, Users buttons, Users route and Dashboard links respect permissions (`create_users`, `update_users`, `delete_users`, `view_users`)
- ✅ Role management: admins can create users as Admin/User and change roles for users in their company; super admins see a Role column and role filter (All/Super Admin/Admin/User) and can change any non-super-admin user's role; self role changes and super_admin role changes are blocked
- ✅ Company assignment (Dec 27): super admin must choose a company when creating a user and can move a non-super-admin user to another company when editing; admins stay locked to their own company; GET /companies powers the selector
- ⏭ Later (user deferred notifications): full Notifications page, real-time notifications
- ⏭ Next candidates: tenant-aware views (Companies page still placeholder; only the minimal `/companies` list endpoint exists for the user form), custom hook for the repeated fetch pattern (Dashboard, CacheMetrics, ActivityLogs and Users repeat it), form validation, real-time and chat

**Phase 5:** React Native

## Known issues

- **Old leaked tokens (`1|…`, `2|…`) are still in git history of the public repo.** The tokens themselves were verified dead; don't commit real tokens in future.
- `Sidebar.jsx`: the search box shows on every page but only Users uses it; "Close" hides the content but the sidebar bar stays.
- The 500ms debounce also delays page/sort clicks (only typing needs it).
- Dashboard, CacheMetrics, ActivityLogs and Users each repeat the same fetch + loading + error pattern (candidate for a custom hook).
- `JSON.parse(localStorage.getItem('user'))` would crash the app if the stored text were damaged (unlikely).
- Role/permission data in `localStorage` is refreshed from `GET /profile` on page load; a role change takes effect on the next load/login.
- Users created before role assignment existed have no role and show “No role” until edited (saving them as Admin/User assigns the role).
- Users created by a super admin before company assignment was added have `company_id = null`; editing them as super admin now requires choosing a company.
- Companies, Subscriptions and Settings are placeholders (only `/companies` list exists for the user form selector).
