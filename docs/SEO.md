# SEO implementation

- Each exported English and Bahasa Malaysia page uses Next Metadata for a title, description, absolute canonical, Open Graph, locale, bilingual hreflang and social preview image. Language switches preserve the current route.
- The Nikah and Sanding collections, bridal rental, made-to-measure, bridal packages and fitting request routes have dedicated localized copy.
- The homepage provides Organization and LocalBusiness JSON-LD with the boutique name, supplied address and identified social profiles. Public inner pages include BreadcrumbList. Relevant services include Service JSON-LD. Inspiration stories include Article JSON-LD.
- Seed designs are styling concepts and use noindex. Product JSON-LD is reserved for verified inventory present in source data at build time. Browser-local admin edits are visible to that browser and cannot replace crawlable metadata or structured data.
- Sitemap XML excludes account, admin, staff, internal search and sample product pages. Account, admin, staff and search exports use noindex and nofollow, which crawlers can read because robots.txt allows crawling. The default export includes a custom 404 page.
- Set the deployed origin before the production build. Indexing applies when the merchant chooses a public release.
