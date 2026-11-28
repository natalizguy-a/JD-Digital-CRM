# 05 · Installable on iPhone and Android (PWA)

## Checklist
- `manifest.webmanifest` with `name`, `short_name`, `start_url`, `display: standalone`, `theme_color`, `background_color`, and icons 192×192 and 512×512 (plus a maskable icon).
- Served over **HTTPS** (Netlify does this).
- A **service worker** that caches the app shell so the app opens offline and shows an offline notice for data.
- `apple-touch-icon` link and `<meta name="apple-mobile-web-app-capable">` for iOS.

## iPhone vs Android
- **Android (Chrome):** shows an install prompt or "Install app" in the ⋮ menu once the manifest and service worker are valid.
- **iPhone (Safari):** no automatic prompt: Share → **Add to Home Screen**. The app shows a one-time hint on iOS.

## Most common mistake
Caching API responses or the HTML forever in the service worker, so users never see new deploys. Our worker uses **network-first for navigations** and cache-first only for hashed static assets, and never caches `/api/*` or Supabase requests.

## Sources
- MDN, Progressive web apps: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps
- MDN, Making PWAs installable: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
- web.dev, Learn PWA: https://web.dev/learn/pwa/
- Read 2026-11-27.
