# Velora Connect

**Connect. Share. Express.** — a mobile-first, consent-first website where visitors voluntarily share their display name, optional email, public social handles (Instagram, Facebook, TikTok, Snapchat), an optional WhatsApp number and an optional photo/video with the site owner.

## Technology
- Plain static HTML, CSS and a small vanilla JavaScript file in `public/` — no build step, no frameworks, no third-party scripts, fonts or trackers.
- **Netlify Forms** handles submissions (form `velora-submission`, detected at deploy time from `public/index.html`), including the file upload, a honeypot spam field and Akismet spam filtering.
- `netlify.toml` publishes `public/` and sets basic security headers.

## Pages
- `/` — landing page, security promise, submission form, FAQ
- `/success` — confirmation page after a submission
- `/privacy` — privacy notice and data-handling explanation

## Run locally
```bash
netlify dev --port 8889
```
Or open `public/index.html` with any static file server (form submission only works on Netlify).

## Setup notes
- Form detection must be enabled for the project (Forms settings) and the site redeployed before submissions are accepted. Submissions are viewed in the project's Forms area.
- Uploads are limited to one file under 7.5 MB (Netlify Forms caps a request at 8 MB).
- Consider adding a direct contact email for deletion requests to `public/privacy.html`.
