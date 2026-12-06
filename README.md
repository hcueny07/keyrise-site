# Vinto website

Static site for Vinto (home and pricing, a page for brokers, the savings calculator, privacy policy, help, and the pages agents share with clients). Hosted on Netlify (site files are published from this folder; security headers live in `_headers`). Publishing is Hudson's call: never deploy without asking.

- Demo buttons: paste a booking link into the `LINKS` object near the bottom of `index.html`. Until then the buttons open an email to support@vintorealty.com.
- Launch day: set `LIVE = true` near the bottom of `index.html` only after Apple has approved the app. The date alone does not switch the page.
- Screenshots in `img/app-*.jpg` are the app's own screens with sample data (build 9, dark look, 780 × 1688).
- The help page does not list every feature on purpose. Search inside the app does that.
- Computer portal: `site.js` has one switch, `PORTAL_LIVE`. While it is `false` the site shows no Sign in button or portal sections; flip it to `true` when the portal at `PORTAL` is open to agents.
