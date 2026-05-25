# Add Hardcoded Login System

Add a client-side authentication layer in front of the existing Radar app. No backend — credentials are hardcoded (`admin` / `admin123`) and session is tracked in `localStorage`. Structure is modular so a real API/DB can replace the check later.

## Files to create

- `src/context/AuthContext.tsx` — `AuthProvider` + `useAuth()` hook. State: `isAuthenticated`, `user`. Methods: `login(userId, password)` (returns `{ ok, error }`), `logout()`. Reads/writes `localStorage` keys `loggedIn` and `userId`. Validates against a single `verifyCredentials()` function (the only place to swap in API logic later).
- `src/components/ProtectedRoute.tsx` — Wraps children; if `!isAuthenticated`, `<Navigate to="/login" replace />`.
- `src/pages/Login.tsx` — Full-screen login page using existing dark/cyan radar theme (`instrument-panel`, `glow-text`, `glow-border`, `font-mono`, primary cyan). Centered card with header matching the app header style.
- `src/components/LoginForm.tsx` — Controlled form: User ID input, Password input with Eye/EyeOff show-hide toggle (lucide-react), Login button, inline error "Invalid User ID or Password" on failure. On success, navigates to `/`.

## Files to modify

- `src/App.tsx` — Wrap `Routes` in `<AuthProvider>`. Add `/login` route (public). Wrap `/` route element with `<ProtectedRoute>`.
- `src/pages/Index.tsx` — Add a Logout button in the header (top-right area, next to the `v1.0` version chip). Uses `useAuth().logout()` then navigates to `/login`. Icon: `LogOut` from lucide-react, styled as ghost/outline button matching the existing instrument-panel aesthetic.

## Behavior

```text
visit /             → not logged in → redirect /login
submit valid creds  → store loggedIn=true, navigate /
submit invalid      → show "Invalid User ID or Password"
refresh on /        → AuthProvider reads localStorage → stays logged in
click Logout        → clear localStorage → redirect /login
visit /login logged-in → redirect /
```

## Technical notes

- Auth state initialized synchronously from `localStorage` so `ProtectedRoute` doesn't flash a redirect on first render.
- `verifyCredentials` is an async function returning `Promise<boolean>` even though current impl is sync — keeps the call site ready for a future `fetch` swap.
- No changes to Tool 1 (Radar), Tool 2 (Signal Generator), `radar-utils.ts`, or `waveform-generator.ts`.
- Theme tokens only — no hardcoded colors. Reuses `instrument-panel`, `glow-text`, `glow-border`, `text-primary`, `bg-background`, `font-mono`.
