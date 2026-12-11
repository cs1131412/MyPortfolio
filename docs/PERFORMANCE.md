# Performance Optimization (Assignment 4, Part II)

## How It Was Measured

- **Tool:** Lighthouse 13.8 with Chrome 159 (headless), using Lighthouse's default **mobile** simulation (slow 4G network, 4× slower CPU), which is the strict setting.
- **Build:** the production build (`npm run build`), served by the Express server with a test copy of the database.
- **Pages:** Home, Projects and Education, each run **3 times**. The numbers below are the median.

## Results

| Page | Performance | Accessibility | Best Practices | SEO | Layout shift (CLS) | Largest Contentful Paint |
|---|---|---|---|---|---|---|
| Home | 100 → **100** | 100 → **100** | 100 → **100** | 82 → **100** | 0 → **0** | 0.81 s → 0.81 s |
| Projects | 99 → **100** | 100 → **100** | 100 → **100** | 83 → **100** | 0.072 → **0** | 1.74 s → 1.89 s |
| Education | 100 → **100** | 98 → **100** | 100 → **100** | 82 → **100** | 0.006 → **0** | 1.74 s → 1.89 s |

**The trade-off:** LCP on the data pages is about 0.15 s higher than before. It is still well within Google's "good" range (under 2.5 s), and part of it may be run-to-run variation. CLS and every Lighthouse category improved or stayed at 100.

### On the live site (Vercel)

The same audit on the deployed site, https://myportfolio-six-ecru-51.vercel.app (median of 3 runs):

| Page | Performance | Accessibility | Best Practices | SEO | CLS | LCP | Transferred |
|---|---|---|---|---|---|---|---|
| Home | **100** | **100** | **100** | **100** | **0** | 0.94 s | 97 KB |
| Projects | **100** | **100** | **100** | **100** | **0** | 1.51 s | 98 KB |
| Education | **100** | **100** | **100** | **100** | **0** | 1.54 s | 98 KB |

Vercel serves the hashed files from its CDN with Brotli compression and a one-year cache.

## What Was Changed

### Loading speed
- **Code splitting:** the sign-in and sign-up pages, Messages, Contact, About, Services and Not Found are loaded with `React.lazy`, so visitors only download them when they open those pages. The main bundle went from 298 KB to 274 KB (93 → 87 KB gzipped), and each split page is 0.3–4 KB.
- **Keeping the data pages together:** Projects and Education were lazy-loaded at first, but that made their LCP worse by adding a request before the data fetch could start. They stay in the main bundle.
- **Lazy images:** project images below the first row use `loading="lazy"`.
- **Server, from earlier in Assignment 4:**
  - gzip compression.
  - Content-hashed JS and CSS cached for a year (`immutable`).
  - `index.html` never cached, so new deploys show up straight away.

### Visual stability
- **Footer jump:** the only layout shift was the footer jumping when content loaded. While a page's code or data is loading, the content area now fills the screen, so the footer starts below the fold. CLS went from 0.072 to 0.
- **Placeholder cards:** Projects shows grey placeholder cards, and Education placeholder entries, the same size as the real content.

### SEO and accessibility
- **Meta tags:** added a meta description and theme colour.
- **robots.txt:** added a real `robots.txt`. Before, the server answered `/robots.txt` with the website's HTML.
- **Logo link:** the logo is now decorative, so the link's accessible name matches its visible text, "Colby Smith".
- **Headings:** qualification titles are `h2`, so headings no longer skip a level.

## Re-checking

Run Lighthouse in Chrome DevTools (**Lighthouse** tab → **Analyze page load**) on the deployed site. The first API request after a quiet period is a little slower (a serverless "cold start"), so open the site once before measuring.
