# AGENTS.md — Velora Connect

## Architecture
Static site, no build step. Netlify publishes `public/` (see `netlify.toml`). There is no server code.

- `public/index.html` — landing page + the **only** Netlify form (`name="velora-submission"`, `data-netlify="true"`, `netlify-honeypot="bot-field"`, `action="/success"`, multipart). Netlify detects it by parsing this static HTML at deploy time — keep it static HTML, never JS-rendered.
- `public/app.js` — progressive enhancement: custom accessible validation (sets `novalidate`), strips leading `@` from handles, shows the media-consent checkbox only when a file is attached, submits via `fetch("/", { body: FormData })` (no Content-Type header so the multipart boundary is kept), then redirects to `/success`. Without JS the form posts natively to `/success`.
- `public/styles.css` — all styling; design tokens (black / champagne gold / white) in `:root`.
- `public/success.html`, `privacy.html`, `404.html` — share the same header/footer markup (duplicated by hand; update all pages together).
- `.netlify/features/netlify-forms` — marker that asks the deploy workflow to enable form detection. Keep it.

## Conventions & non-negotiables
- Never add fields for passwords, verification/recovery codes or login credentials, and never add any third-party login look-alike.
- No analytics, tracking pixels, external fonts or third-party scripts (privacy notice promises this).
- If you rename or add form fields, keep the `name` attributes stable — Netlify validates submissions against the deployed form's fields. Update the privacy notice if collected data changes.
- Upload limit 7.5 MB client-side (Netlify cap is 8 MB per request).
- Wordmark/logo is pure CSS/text (`.wordmark`, `.monogram`); favicon is `public/favicon.svg`.
