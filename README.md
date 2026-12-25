# 963-app.com

Website for **963**, the Syrian marketplace app for cars, real estate, goods, equipment and services. It's a static site served by GitHub Pages at <https://963-app.com>, in English (`/`) and Arabic (`/ar/`), with light and dark themes.

| Page | English | العربية |
|---|---|---|
| Home | `/` | `/ar/` |
| Privacy | `/privacy.html` | `/ar/privacy.html` |
| Terms | `/terms.html` | `/ar/terms.html` |
| Contact | `/contact.html` | `/ar/contact.html` |
| Delete account (Play Console URL) | `/delete-account.html` | `/ar/delete-account.html` |
| Listing page (shared links, store pages) | `/listing/<id>` (served by `404.html`, drawn by `assets/listing.js` / `listing.css`) and `/listing/?id=<id>` | same page, Arabic first with an English switch |
| Store page | `/s/<slug>` (served by `404.html`, drawn by `assets/store.js` / `store.css`) | same page, Arabic first with an English switch |
| Get the app (ads, QR codes) | `/get` | |

`/get` shows everyone the same three buttons, Google Play, App Store and the direct APK
(`https://dl.963-app.com/963.apk`, on Cloudflare R2), and never redirects. Computers also get a QR code. `utm_*` parameters are passed to Google Play as the install referrer (for example
`https://963-app.com/get?utm_source=meta&utm_campaign=syria_launch`); `?stay` opens the page without counting the visit.
Links with `utm_campaign=talking_things` (the December 2026 Meta ads) show a line about the ad's section, and the first tap
on a button sends a `Lead` event to the Meta Pixel.

## Editing

The pages are generated. Edit `tools/build.py` (text, layout) or `assets/site.css` / `assets/site.js`, then:

```bash
python tools/build.py
```

Hand-written files: `404.html` and `listing/index.html` (keep them the same), `assets/open-app.js`, `assets/store.js`, `assets/store.css`, `assets/listing.js`, `assets/listing.css`, `tools/serve.py`, `.well-known/*`, `CNAME`, `robots.txt`.
`python tools/make_3d.py` makes the web versions of the 3D renders in `assets/3d/` (and puts the app icon on the hero phone; the 3D app-icon render is not used).
`python tools/make_images.py` makes the logo, icons and link preview image from `assets/app-icon.png` (`assets/og-image.png`, 1200×630).

Preview locally: `python tools/serve.py` (like `python -m http.server 8963`, but a missing path gets `404.html` as on
GitHub Pages, so `/listing/<id>` and `/s/<slug>` work), then open <http://localhost:8963>.

## Store pages

`https://963-app.com/s/<slug>` is the web version of a verified account's store page in the app
(`docs/STORE_PAGES.md` in the app repo), for people without the app. `404.html` sees the `/s/` path and loads
`assets/store.js` and `assets/store.css`, which read the public `store_pages` view, `store_categories`, the owner's live
`listings` and the owner's rating from Supabase with the public key (the same values as `assets/forms.js`). A store that
isn't live (`store_live` false, or no such slug) shows "This store isn't available" with the store buttons. Visits are
counted with `track_store_event` (`view`, plus `qr_scan` for `?src=qr`; `call`, `whatsapp` and `share` on those buttons).
On Android the page tries the app once with an `intent://` link and comes back to the web page (`?web=1`) if it isn't
installed, never to Google Play; an "Open in the app" button stays in the footer. `?lang=en` opens it in English.

The header takes the cover photo's shape, as in the app (`_coverSize` in `store_view.dart`): the width ÷ height comes
from the file name (`cover_r1780_…`), or from the photo itself when the name has none. The photo is up to 60% of the
screen tall and the page starts where it ends; when the logo, name and cards don't fit on it (16:9 on a phone) they turn
compact. On screens 900 px and wider, or sideways, the whole photo stands in the middle with a blurred copy at the sides.
A store with no cover keeps the green header with a fixed height.

Testing against the app's local backend: open `http://localhost:8963/s/<slug>?api=local` (honoured only on
`localhost` / `127.0.0.1`) after setting `localStorage.store_api_url` (default `http://127.0.0.1:55421`) and
`localStorage.store_api_key` (the local anon key) in that tab. Don't put the local key in a file.

## Listing pages

`https://963-app.com/listing/<id>` is the web version of the app's listing details screen, for people without the app.
Store pages link every listing here, and shared listing links land here when the app isn't installed. `404.html` /
`listing/index.html` see a listing id and load `assets/listing.js` with `store.css` and `listing.css`. They read the live
listing (`is_live`), the owner's public profile, their store (`store_pages`, for "From <store>" and its link), the
category, car make / model names and up to 6 more live listings of the owner, with the public key. The page shows the
photos (swipe, arrows, full screen), price, title, place, description, section details, listing info, map, seller and
call / WhatsApp (only while `approved`, as in the app). The section detail labels are copied from the app's
`lib/features/sections/specs/*_fields.dart`: keep them in step. Views, calls, WhatsApp taps and shares are counted with
`track_listing_event`. On Android a link opened from another app tries the app once and comes back to the web page
(`?web=1`); links followed from this site stay on the web. A listing that isn't live shows "This listing is no longer
available" with the store buttons. `/listing/` with no id still shows the get-the-app screen (`assets/open-app.js`).
`?lang=en` opens it in English; `?api=local` works as for store pages. GitHub Pages lets browsers cache files for
10 minutes, so after changing `store.js`, `store.css`, `listing.js` or `listing.css`, raise the `?v=` number on their links in
`404.html` and `listing/index.html`.

## At launch

- In `tools/build.py` set `LAUNCHED = True`, then rebuild. The store badges stop saying "Coming soon" (they already link to the stores).
- The store links (`https://play.google.com/store/apps/details?id=com.l7techs.app963`, `https://apps.apple.com/app/id6833439652`) are in `tools/build.py`, `assets/open-app.js`, `get/index.html` and `listing/index.html` / `404.html`. They work as soon as each store publishes the app.
- In `.well-known/assetlinks.json` replace the two `REPLACE_WITH_…` values with the SHA-256 fingerprints from Play Console → App integrity. The third fingerprint is the local debug keystore, for testing.
- The logo and icons come from `assets/app-icon.png`, a copy of the app's `assets/branding/app_icon.png`. If the app icon changes, copy it again and run `python tools/make_images.py`.

## Forms

The delete-account form posts to the 963 Supabase `contact_messages` table with the public key (`assets/forms.js`). Row-level security only allows inserting new messages.

## Domain

`CNAME` holds `963-app.com`. DNS at GoDaddy: four `A` records for `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and a `CNAME` for `www` → `l7techs.github.io`. Then turn on Settings → Pages → Enforce HTTPS.
