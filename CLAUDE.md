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
- **Don't add libraries** (router, axios, UI kits, etc.) without discussing first. Currently: only `react` + `react-dom`.
- Keep state ownership clear; prefer reusable components as patterns repeat.
- Don't restart or restructure; continue from the existing code.

## Environment

| Item | Value |
|---|---|
| OS | Windows |
| Tooling | Vite 8, React 19, ESLint |
| Run | `npm run dev` |
| API base | `http://saas-core.test/api` (Laravel Herd) |
| Branches | Work on `dev`; `main` is the stable branch |

## Current code

```
src/
├── main.jsx            # StrictMode root (effects run twice in dev; this is expected)
├── App.jsx             # owns `search` + `page`; handleSearch() resets page to 1; layout (.layout/.content)
├── index.css           # all styles (Vite demo CSS removed): layout, header, table, pagination, buttons
├── components/
│   ├── Sidebar.jsx     # open/close toggle, title, controlled search input, nav items
│   └── Header.jsx      # <header>: page title (prop) + hardcoded "Admin"
└── pages/
    └── Users.jsx       # table (ID/Name/Email), sortBy/sortOrder state + handleSort, pagination via meta,
                        # 500ms debounce, AbortController, response.ok, faded table while reloading
```

State flow: `App` owns `search`/`setSearch` and `page`/`setPage`. Sidebar gets `search` + `setSearch={handleSearch}`; Users gets `search`, `page`, `setPage`. Sort state lives in Users (only Users needs it); handleSort also calls `props.setPage(1)`.

## Backend API essentials

- Auth: `Authorization: Bearer <token>` (Sanctum). Get a token from `POST /api/login` (`email`, `password`).
- Response format: `{ status, message, data, meta }`. Lists put pagination in `meta`: `current_page`, `last_page`, `per_page`, `total`.
- Users: `GET /users?search=&sort_by=&sort_order=&per_page=&page=`, `GET /users/{id}`, `POST /users/store`, `PUT /users/{id}`, `DELETE /users/{id}`. Each needs the matching permission.
- Other: `GET /profile`, `POST /logout`, `GET /notifications`, `POST /notifications-read-all`, `GET /cache-metrics`.
- Seed logins (password `123456`): `admin@saas.com` (super admin), `admin1@test.com`, `admin2@test.com` (company admins).
- New backend routes use POST by convention.

## Concepts covered so far

Components, JSX, props, `useState`, `useEffect`, controlled inputs, conditional rendering, lists and keys, Fetch API, bearer auth, `URLSearchParams`, loading and error states, `.catch` / `.finally`, `setTimeout` / `clearTimeout`, effect cleanup, debouncing, StrictMode double-invocation, AbortController, `response.ok` / throwing into `.catch`, ternary vs `if` (throw is a statement), multi-statement arrow functions `{ }`, `.then(success, failure)` pitfall, dependency arrays, optional chaining `?.`, lifting state up, keep state as low as possible, `disabled` + `||`, CSS flexbox / gap / :hover / :disabled, HTML tables, semantic tags.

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
6. ✅ Design polish (sidebar, form card, buttons)

**Phase 3: auth (in progress, Dec 19)**
1. ✅ Login form (`components/Login.jsx`) calls `POST /api/login`, saves token in `localStorage`
2. ✅ `App.jsx` shows Login if no token, else dashboard (`onLogin` doorbell); all 3 hardcoded tokens replaced by `localStorage.getItem('token')`
3. ⏭ **Next:** save `user` in localStorage (JSON.stringify/parse) + show real name in Header; Logout button (`POST /api/logout`, clear storage, set token/user null)
4. Then: on any 401 → clear token and return to login; API helper (one place for URL + Authorization header); React Router; protected routes; style the Login page; revoke leaked tokens `1|…`, `2|…` (logout as those users deletes all their tokens)

**Phase 3 (rest):** React Router, API service layer, protected routes, custom hooks, form validation

**Phase 4: SaaS features in the UI:** tenant-aware views, role-based UI, notifications, cache metrics, real-time and chat, activity logs

**Phase 5:** React Native

## Known issues

- **Old leaked tokens (`1|…`, `2|…`) are still in git history of the public repo.** Code no longer uses them; revoke by logging out as their owners (backend logout deletes all of a user's tokens).
- The API URL is hardcoded; centralize it (e.g. `VITE_API_URL`).
- `Sidebar.jsx` has an empty `useEffect`; menu shows default bullets; "Close" hides content but the 220px bar stays.
- The 500ms debounce also delays page/sort clicks (only typing needs it).
- Header shows hardcoded "Admin" and title "Users".
