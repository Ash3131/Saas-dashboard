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
| API base | `VITE_API_URL` in `.env` (git-ignored); copy `.env.example` to `.env` after cloning. Value: `http://saas-core.test/api` (Laravel Herd) |
| Branches | Work on `dev`; `main` is the stable branch |

## Current code

```
src/
├── main.jsx               # StrictMode + <BrowserRouter> around <App/>
├── api.js                 # apiFetch(path, options): VITE_API_URL, Bearer token, JSON body, error shape ({...data, status, message}).
│                          # On 401 with a token: clears localStorage and fires window event 'unauthorized' (App listens, no reload).
├── App.jsx                # owns search, page, token, user (token/user from localStorage); <Routes>: /login, and protected
│                          # layout route with /dashboard, /users, /companies, /subscriptions, /cache-metrics, /settings; "/" redirects to /dashboard
├── index.css              # all styles. CSS variables in :root (navy sidebar, lime accent, pill buttons, rounded cards); dashboard classes start with dash-
├── utils/
│   └── format.js          # timeAgo(), errorText() (403 -> "No access", else "Unavailable")
├── components/
│   ├── Layout.jsx         # sidebar + header + <Outlet/>; page title looked up from the URL (PAGE_TITLES)
│   ├── ProtectedRoute.jsx # no token -> <Navigate to="/login">, else <Outlet/>
│   ├── Sidebar.jsx        # toggle, search input, nav items as <NavLink> (active style)
│   ├── Header.jsx         # page title, user name pill, Logout
│   ├── Login.jsx          # POST /login, saves token + user in localStorage, calls props.onLogin(token, user)
│   ├── UserForm.jsx       # one form for add and edit (props.user decides); field errors + `general` error
│   ├── StatCard.jsx       # reusable number card (label, value, hint, loading, error, dark, small)
│   ├── SignupsChart.jsx   # CSS bar chart of signups per day (data from /dashboard/signups)
│   └── ActivityFeed.jsx   # recent audit log entries (data from /activity-logs)
└── pages/
    ├── Dashboard.jsx      # 5 requests via Promise.allSettled (each card/list has its own error); stat cards, recent users,
    │                      # notifications + "Mark all read", signups chart, activity feed, Refresh
    ├── Users.jsx          # table, sorting, pagination, debounced search, AbortController, delete, edit/add form
    ├── CacheMetrics.jsx   # hit ratio, hits, misses, refresh (ignore-flag pattern in useEffect)
    └── Companies.jsx, Subscriptions.jsx, Settings.jsx   # "coming soon" placeholders (no backend endpoints yet)
```

State flow: `App` owns `search`/`setSearch`, `page`/`setPage`, `token` and `user`. Search and page are only used by Users, so they should move down into `Users` (planned). Dashboard gets `user` for the greeting. Callback props ("doorbells") tell a parent something happened: `onLogin`, `onSuccess`, `onCancel`, `onLogout`.

## Backend API essentials

- Auth: `Authorization: Bearer <token>` (Sanctum). Get a token from `POST /api/login` (`email`, `password`).
- Response format: `{ status, message, data, meta }`. Lists put pagination in `meta`: `current_page`, `last_page`, `per_page`, `total`.
- Users: `GET /users?search=&sort_by=&sort_order=&per_page=&page=`, `GET /users/{id}`, `POST /users/store`, `PUT /users/{id}`, `DELETE /users/{id}`. Each needs the matching permission.
- Other: `GET /profile`, `POST /logout`, `GET /notifications` (meta.unread_count), `POST /notifications-read-all`, `GET /cache-metrics` (hit, miss, total, hit_ratio).
- Dashboard (added Dec 23, GET): `GET /dashboard/signups?days=7` (`data`: date, label, count; `meta`: days, total), `GET /activity-logs?per_page=` (`data`: id, action, subject, label, actor, created_at).
- Seed logins (password `123456`): `admin@saas.com` (super admin), `admin1@test.com`, `admin2@test.com` (company admins).
- New backend routes use POST by convention.

## Concepts covered so far

Components, JSX, props, `useState`, `useEffect`, controlled inputs, conditional rendering, lists and keys, Fetch API, bearer auth, `URLSearchParams`, loading and error states, `.catch` / `.finally`, `setTimeout` / `clearTimeout`, effect cleanup, debouncing, StrictMode double-invocation, AbortController, `response.ok` / throwing into `.catch`, ternary vs `if` (throw is a statement), multi-statement arrow functions `{ }`, `.then(success, failure)` pitfall, dependency arrays, optional chaining `?.`, lifting state up, keep state as low as possible, `disabled` + `||`, CSS flexbox / gap / :hover / :disabled, HTML tables, semantic tags, nested `.then` to read the error body (`throw data`), `key` to reset a component, callback props, early `return`, `localStorage` with `JSON.stringify`/`JSON.parse`, env variables (`import.meta.env.VITE_*`), a shared fetch helper (`api.js`), global 401 handling, CSS variables, React Router (`Routes`/`Route`, layout routes with `Outlet`, `NavLink`, `Link`, `Navigate`, `useLocation`), protected routes, `Promise.allSettled` (one failing request must not break the page), the `ignore` flag in effects, reusable components with props (`StatCard`), shared helper modules (`utils/format.js`), custom window events (`unauthorized`), per-widget loading/empty/error states.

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
4. ✅ Sorting (clickable headers with ▲▼; resets page to 1). Pending: backend sort whitelist (see below)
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
- ⏭ Next candidates: full Activity Logs page (paginated; `/activity-logs` already has meta), full Notifications page, role-based UI (hide sidebar items and buttons by permission), tenant-aware views (Companies page needs a backend endpoint), custom hook for the repeated fetch pattern (Dashboard and CacheMetrics both repeat it, so the need is now felt), form validation, real-time and chat

**Phase 5:** React Native

## Known issues

- **Old leaked tokens (`1|…`, `2|…`) are still in git history of the public repo.** Code no longer uses them; revoke by logging out as their owners (backend logout deletes all of a user's tokens).
- `Sidebar.jsx`: the search box shows on every page but only Users uses it; "Close" hides the content but the sidebar bar stays.
- The 500ms debounce also delays page/sort clicks (only typing needs it).
- Dashboard, CacheMetrics and Users each repeat the same fetch + loading + error pattern (candidate for a custom hook).
- `JSON.parse(localStorage.getItem('user'))` would crash the app if the stored text were damaged (unlikely).
- Companies, Subscriptions and Settings are placeholders.
