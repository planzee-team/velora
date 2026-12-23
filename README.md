# VELORA — website

Static one-page branding site for VELORA dessert (Fayoum, Egypt), plus a generated page per product.
No frameworks, no build step at runtime, no external requests: the page is plain HTML, CSS and JS with the
font embedded in the stylesheet.

Live: https://planzee-team.github.io/velora/
Domain (reserved, not connected yet): **velora-dessert.com** — the footer prints it; connect DNS when ready.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Home page: hero, scrolling strip, menu (all products), story, contact, footer |
| `product.html` | Product page template; reads `?id=<product-id>` and fills itself from `products.json` |
| `products.json` | **All site content**: brand, contact, and the product list |
| `style.css` | All styling, font embedded |
| `app.js` | Shared motion: loader, custom cursor, reveals, scroll progress |
| `home.js` | Renders the product cards on the home page |
| `product.js` | Renders a single product page |
| `logo.jpg`, `favicon.png` | Brand artwork (used as supplied, never redrawn) |
| `planzee.png` | Planzee credit logo in the footer |

You only ever need to edit **`products.json`**. Adding, removing or editing a product never requires
touching code.

## Adding a product

Open `products.json` and add one object to the `products` array:

```json
{
  "id": "kunafa-roll",
  "name": "Kunafa Roll",
  "desc": "Crisp kunafa, cream, pistachio",
  "long": "The full description that appears on the product page.",
  "price": "EGP 120",
  "image": "images/kunafa-roll.jpg",
  "gallery": ["images/kunafa-roll-1.jpg", "images/kunafa-roll-2.jpg"],
  "video": ""
}
```

- `id` must be unique: lowercase English letters, numbers and dashes, no spaces. It becomes the page
  address: `product.html?id=kunafa-roll`. Never change an `id` after the page is shared, or that link dies.
- `name`, `desc`, `price` show on the card and on the page.
- `long` is the longer text on the product page.
- `image` is the main picture; `gallery` holds extra pictures (2–3 works best).
- `video` is reserved: leave it empty for now. When a video exists, put its file name here and it appears
  in the reserved slot on the product page with no code change.
- Leave `image` / `gallery` empty and the page shows a branded placeholder instead.

Upload the pictures to the same repository (a folder such as `images/`) and write the path exactly as it
appears, relative to the site root. Use compressed WebP or JPEG (under ~200 KB each) because most visitors
are on mobile in Egypt.

## Deleting a product

Delete that whole `{ ... }` object from the array, including the comma before or after it. The card and its
page disappear. Nothing else to clean up.

## The phone number

Every "Order by Call" button on the site reads one value:

```json
"contact": {
  "phone": "+20 11 57645263",
  "phoneIntl": "+201157645263",
  "address": "Faiyum, Egypt",
  "socials": { "facebook": "", "tiktok": "", "instagram": "" }
}
```

- `phone` is what is printed on the page, exactly as written.
- `phoneIntl` is what the buttons dial: international form, no spaces (`+20...`).
- The order button in the Contact section and the sticky "Order by Call" button on every product page both
  read `phoneIntl`. Change it once and every button on every page updates.
- `socials` holds the Facebook, TikTok and Instagram links. While a value is empty, that button shows as a
  dashed placeholder with "link to be added". Paste the full address (`https://...`) and it becomes a real
  link that opens in a new tab.

Change it once and every button on every page updates.

## Publishing a change

1. Edit the file (usually `products.json`) in the GitHub repository.
2. Commit to the `main` branch.
3. GitHub Pages redeploys automatically in about a minute.

## Notes

- No cart, no online payment: ordering happens by phone only.
- Content currently in `products.json` is placeholder text and prices, to be replaced with the real menu.
- The logo image already carries its cream background and the domain `www.VELORA-DESSERT.com` inside the
  artwork; every page background uses the same cream so the artwork has no visible edges.
- The scrolling strip under the hero lists the product lines; its words are in `home_body.html`.
