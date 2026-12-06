# Recue — Website

Static site for the Recue iOS app: the landing page and the legal and support pages the App Store links to.

Operated by **Town76 Labs** · Contact: `info@town76labs.com` · Live at https://recue.town76labs.com

## Pages

| Page | Path |
|------|------|
| Landing page (English) | `/` |
| Landing page (Turkish) | `/tr/` |
| Privacy Policy (English) | `/privacy-policy.html` |
| Privacy Policy (Turkish) | `/tr/gizlilik.html` |
| Support (English) | `/support.html` |
| Support (Turkish) | `/tr/destek.html` |
| Page not found | `/404.html` |

`/privacy-policy.html` and `/support.html` keep the paths of the earlier site, so links to them keep working.

## How it is built

The pages are exported from the Recue design canvas (Claude Design) and need no build step: plain HTML and CSS, two small scripts (`assets/orb.js` draws the orb, `assets/hero.js` runs the opening animation and the waveform; both honour reduced motion), the Inter typeface served from `assets/fonts`, and WebP screenshots of the app. Nothing is loaded from other sites and there is no analytics or tracking.

Third-party notices: `assets/licenses.txt`.

## Hosting

GitHub Pages from the `main` branch, root folder. `CNAME` sets the custom domain; the DNS record at GoDaddy is `recue` → CNAME → `town76labs.github.io`.
