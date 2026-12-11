# Keyridge website

Static site for Keyridge (home and pricing, a page for brokers, the savings calculator, privacy policy, help, and the pages agents share with clients). Hosted on Netlify (site files are published from this folder; security headers live in `_headers`). Publishing is Hudson's call: never deploy without asking.

- "Talk to us" buttons open an email to support@getkeyridge.com (the `LINKS` booking-link object is gone from `index.html`).
- Launch day: the site shows no launch date and has no `LIVE` switch anymore (removed Dec 4). Keep dates out of public pages (this README is hidden from visitors by `_redirects`).
- Screenshots in `img/app-*.jpg` are the app's own screens with sample data (build 9, dark look, 780 × 1688).
- The help page does not list every feature on purpose. Search inside the app does that.
- Computer portal: `site.js` has one switch, `PORTAL_LIVE`. While it is `false` the site shows no Sign in button or portal sections; flip it to `true` when the portal at `PORTAL` is open to agents.
- Google Analytics (GA4): open `site.js` and paste the measurement ID (it looks like `G-XXXXXXXXXX`) between the quotes on the line `var GA_ID = '';` near the top. That is the only place. While it is empty nothing loads and no cookie notice shows. Once set, visitors see a small notice (Accept / Decline, remembered in their browser) and Google's tag loads only after Accept. It runs on the pages that load `site.js` (home, brokers, help, privacy, terms, start, welcome and the other agent pages), never on the private client pages. `_headers` already allows Google's hosts.
- Terms of Service (`terms.html`) is live with "Last updated: December 10, 2026". Change that line whenever the text changes.
- Walkthrough video: `video/keyridge-how-it-works-v5.mp4` (light look, 10:17, 12 chapters; Dec 7). The Help page has chapter buttons with the start times; if the video is re-cut, update the `data-t` seconds in `support.html`. The older `keyridge-how-it-works.mp4` and `keyridge-how-to.mp4` stay on the server only so old links keep working. The videos were renamed from `vinto-*` on Dec 10, 2026 (Keyridge rename); `_redirects` sends the old file names to the new ones.
