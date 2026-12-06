# Search and AI discoverability

Production origin: `https://iamabdulrehman.vercel.app`

## Architecture

- **`src/lib/seo/meta.ts` (`seoHead`)**: Generates unique document titles, meta descriptions, single canonical URLs, `robots` directives (`index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1` on public routes; `noindex, follow` on parameterized filter views; `noindex, nofollow` on `/dashboard`, `/studio/*`, and empty sections), Open Graph tags, and Twitter Cards.
- **`src/lib/seo/jsonld.ts`**: Emits a unified Schema.org JSON-LD `@graph` anchored on stable `@id` URIs:
  - `/#person` (`Person` — Abdul Rehman, NUST SEECS, Founder & CEO of Stayza, `sameAs` GitHub & LinkedIn)
  - `/#website` (`WebSite`)
  - `https://www.stayza.pk/#organization` (`Organization`, linked via `founder`)
  - `ProfilePage` on `/` and `/about`
  - `WebPage` + `WebApplication` / `MobileApplication` / `SoftwareApplication` + `SoftwareSourceCode` on `/projects/$slug`
  - `BlogPosting` on `/writing/$slug` (with per-article OG images and `about` links to related projects)
  - `CollectionPage`, `ContactPage`, `WebPage`, and `BreadcrumbList` across secondary routes
- **Discovery endpoints**: `/robots.txt` (explicit `Googlebot`, `Bingbot`, `Applebot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `GPTBot`, `Google-Extended`, `ClaudeBot`, and `*` policies; disallows `/studio`, `/dashboard`, `/_serverFn`), `/sitemap.xml`, `/rss.xml`, and `/llms.txt`.
- **Security & HTTP headers (`vite.config.ts` Nitro `routeRules`)**: Sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, and `Permissions-Policy` globally, plus `X-Robots-Tag: noindex, nofollow` on `/dashboard`, `/studio`, `/_serverFn`, and `/resume/abdul-rehman.html`.

## Verification & Automated QA

Run `npm run verify` (route generation, TypeScript check, Vitest unit/schema tests, production Nitro build) and `node scripts/check-seo.mjs <origin>` against a running production build to verify:

- HTTP 200 on every public route and HTTP 404 on missing slugs
- Single production canonical URL, unique title/description, single `<h1>`, and non-empty `alt` attributes
- Zero inline `opacity:0` in SSR HTML so crawlers and initial paint receive full readable content
- Valid, parseable JSON-LD on every public route
- `robots.txt`, `sitemap.xml` (no month-only `lastmod` dates, no private routes), `rss.xml`, `llms.txt`, and `X-Robots-Tag` headers on private routes

## Search Console, Bing Webmaster Tools & IndexNow

The site includes the Google Search Console HTML verification meta tag in `src/routes/__root.tsx`. Presence of the tag does not verify external account access or submit URLs automatically.

In the property owner's accounts:

1. **Google Search Console**:
   - Submit `https://iamabdulrehman.vercel.app/sitemap.xml` under **Sitemaps**.
   - Use **URL Inspection** on `/`, `/about`, `/projects`, `/projects/stayza`, `/projects/campusflow`, `/projects/madad`, and `/writing`.
   - Monitor **Performance** (including AI Overviews / AI Mode search appearance and query groups where exposed by Google Search Console), **Page Indexing**, and **Core Web Vitals** (LCP, INP, CLS).
2. **Bing Webmaster Tools & IndexNow**:
   - Import or verify `https://iamabdulrehman.vercel.app` and submit `/sitemap.xml`.
   - Monitor **AI Performance** (Copilot / Bing AI citations and cited pages).
   - For instant update notifications via IndexNow: set `INDEXNOW_KEY` in environment, publish the matching `public/<INDEXNOW_KEY>.txt` file, and run `npm run seo:indexnow -- /path/updated` only for genuinely added, modified, or removed URLs.
3. **Analytics**:
   - First-party cookie-less page-view tracking (`src/features/analytics/components/PageViewTracker.tsx`) records path and `document.referrer` (allowing measurement of referrals from search engines and AI assistants like `chatgpt.com` or `perplexity.ai` when referrers are passed).

## Editorial & External Authority Rules

- Keep every claim grounded in shipped software, real metrics, and verifiable academic or organizational facts. Never fabricate awards, credentials, users, or endorsements.
- Maintain consistent identity, URLs, and descriptions across GitHub (`@rehmanoncloud9`), LinkedIn (`arehman-builds`), `stayza.pk`, NUST/community profiles, and this portfolio as the canonical source of truth.
- `llms.txt` is an optional tool-friendly index, not a ranking factor. Google's AI features rely on standard technical SEO, crawlable HTML, and helpful original content.

## References

- [Google AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- [ProfilePage structured data](https://developers.google.com/search/docs/appearance/structured-data/profile-page)
- [Article structured data](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Building a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [OpenAI Crawlers documentation](https://platform.openai.com/docs/bots)
- [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a)
