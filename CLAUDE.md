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
| API base | `VITE_API_URL` in `.env` (git-ignored); copy `.env.example` to `.env` after cloning. Value: `http://saas-core.test/api` (Laravel Herd) |
| Branches | Work on `dev`; `main` is the stable branch |

## Current code

```
src/
├── main.jsx            # StrictMode root (effects run twice in dev; this is expected)
├── api.js              # apiFetch(path, options): one place for VITE_API_URL, Bearer token, JSON body,
│                       # error shape ({...data, status, message}); on 401 with a token it clears
│                       # localStorage and reloads (back to login). AbortError is passed through.
├── App.jsx             # owns search, page, token, user (token/user read from localStorage); shows <Login> when no token;
│                       # handleSearch() resets page to 1; handleLogout() calls POST /logout then clears storage and state
├── index.css           # all styles. CSS variables in :root (navy sidebar, lime accent, pill buttons, rounded cards)
├── components/
│   ├── Sidebar.jsx     # open/close toggle, title, controlled search input, nav items (not clickable yet)
│   ├── Header.jsx      # page title (prop), user name pill, Logout button (props.onLogout)
│   ├── UserForm.jsx    # one form for add and edit (props.user decides); POST /users/store or PUT /users/{id};
│   │                   # password only sent if typed; field errors + `general` error; Cancel
│   └── Login.jsx       # POST /login, saves token + user in localStorage, calls props.onLogin(token, user)
└── pages/
    └── Users.jsx       # table (ID/Name/Email/Actions), sorting, pagination via meta, 500ms debounce, AbortController,
                        # delete with confirm, edit/add form toggle, refreshKey to reload after changes
```

State flow: `App` owns `search`/`setSearch`, `page`/`setPage`, `token` and `user`. Sidebar gets `search` + `setSearch={handleSearch}`; Users gets `search`, `page`, `setPage`; Header gets `user` + `onLogout`. Sort state lives in Users (only Users needs it); handleSort also calls `props.setPage(1)`. Callback props ("doorbells") tell a parent something happened: `onLogin`, `onSuccess`, `onCancel`, `onLogout`.

## Backend API essentials

- Auth: `Authorization: Bearer <token>` (Sanctum). Get a token from `POST /api/login` (`email`, `password`).
- Response format: `{ status, message, data, meta }`. Lists put pagination in `meta`: `current_page`, `last_page`, `per_page`, `total`.
- Users: `GET /users?search=&sort_by=&sort_order=&per_page=&page=`, `GET /users/{id}`, `POST /users/store`, `PUT /users/{id}`, `DELETE /users/{id}`. Each needs the matching permission.
- Other: `GET /profile`, `POST /logout`, `GET /notifications`, `POST /notifications-read-all`, `GET /cache-metrics`.
- Seed logins (password `123456`): `admin@saas.com` (super admin), `admin1@test.com`, `admin2@test.com` (company admins).
- New backend routes use POST by convention.

## Concepts covered so far

Components, JSX, props, `useState`, `useEffect`, controlled inputs, conditional rendering, lists and keys, Fetch API, bearer auth, `URLSearchParams`, loading and error states, `.catch` / `.finally`, `setTimeout` / `clearTimeout`, effect cleanup, debouncing, StrictMode double-invocation, AbortController, `response.ok` / throwing into `.catch`, ternary vs `if` (throw is a statement), multi-statement arrow functions `{ }`, `.then(success, failure)` pitfall, dependency arrays, optional chaining `?.`, lifting state up, keep state as low as possible, `disabled` + `||`, CSS flexbox / gap / :hover / :disabled, HTML tables, semantic tags, nested `.then` to read the error body (`throw data`), `key` to reset a component, callback props, early `return`, `localStorage` with `JSON.stringify`/`JSON.parse`, env variables (`import.meta.env.VITE_*`), a shared fetch helper (`api.js`), global 401 handling, CSS variables.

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

**Phase 3: auth (mostly done, Dec 21)**
1. ✅ Login form calls `POST /api/login`, saves token and user in `localStorage`
2. ✅ `App.jsx` shows Login if no token, else the dashboard (`onLogin` doorbell)
3. ✅ Real user name in the Header; Logout button (`POST /api/logout`, then clear storage and state even if the call fails)
4. ✅ `api.js` helper (URL from `VITE_API_URL`, Authorization header, JSON handling); all fetches use it; `.env` git-ignored, `.env.example` committed
5. ✅ Global 401 handler (only when a token exists, so a wrong password still shows its error); uses `window.location.reload()` for now
6. ⏭ **Next:** React Router (discuss before installing, it is the first library), protected routes, sidebar items that navigate and show the active page, revoke the leaked tokens `1|…`, `2|…`

**Phase 3 (rest):** React Router, protected routes, replace the 401 `reload()` with a smoother logout (Context or a router redirect), custom hooks, form validation

**Phase 4: SaaS features in the UI:** tenant-aware views, role-based UI, notifications, cache metrics, real-time and chat, activity logs

**Phase 5:** React Native

## Known issues

- **Old leaked tokens (`1|…`, `2|…`) are still in git history of the public repo.** Code no longer uses them; revoke by logging out as their owners (backend logout deletes all of a user's tokens).
- The 401 handler uses `window.location.reload()`, which loses unsaved typing. Fine for now.
- `Sidebar.jsx` has an empty `useEffect`; menu items do nothing yet and have no active state; "Close" hides content but the sidebar bar stays.
- The 500ms debounce also delays page/sort clicks (only typing needs it).
- Header title is hardcoded as "Users".
- `JSON.parse(localStorage.getItem('user'))` would crash the app if the stored text were damaged (unlikely).
