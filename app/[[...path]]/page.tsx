import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Site } from "@/components/pages";
import { StaffDashboard } from "@/components/staff/dashboard";
import { StaffLogin } from "@/components/staff/login";
import {
  articles,
  collections,
  gowns,
  image,
  local,
  settings,
  url,
} from "@/lib/content";
import {
  pageCopy,
  parsePath,
  privateRoute,
  routes,
  SITE_URL,
} from "@/lib/routes";

type Props = { params: Promise<{ path?: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return routes.flatMap((route) => {
    const parts = route.split("/").filter(Boolean);
    return [{ path: parts }, { path: ["ms", ...parts] }];
  });
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, path } = parsePath((await params).path);
  const copy = pageCopy(path);
  const title =
    local(copy.title, lang) + (path === "/" ? "" : " | HS BRIGHT Bridal");
  const description = local(copy.description, lang);
  const canonical = SITE_URL + url(path, lang);
  const ogImage =
    SITE_URL +
    ("image" in copy && copy.image ? copy.image : image("hero-nikah"));
  const noindex =
    privateRoute(path) ||
    gowns.some((g) => g.sample && path === "/gowns/" + g.id);
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        "en-MY": SITE_URL + url(path, "en"),
        "ms-MY": SITE_URL + url(path, "ms"),
        "x-default": SITE_URL + url(path, "en"),
      },
    },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "HS BRIGHT Bridal",
      locale: lang === "ms" ? "ms_MY" : "en_MY",
      type: path.startsWith("/bridal-inspiration/") ? "article" : "website",
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
export default async function Page({ params }: Props) {
  const { lang, path } = parsePath((await params).path);
  if (!routes.includes(path)) notFound();
  const [section, slug] = path.split("/").filter(Boolean);
  if (path === "/staff/login") return <StaffLogin lang={lang} />;
  if (section === "staff")
    return <StaffDashboard slug={slug || ""} lang={lang} />;
  const orgId = SITE_URL + "/#boutique";
  const collection = collections.find((c) => c.id === slug);
  const item = section === "gowns" && gowns.find((g) => g.id === slug);
  const article =
    section === "bridal-inspiration" && articles.find((a) => a.id === slug);
  const parentSlug = "/" + section;
  const crumbs = [
    { name: lang === "ms" ? "Utama" : "Home", item: SITE_URL + url("/", lang) },
    ...(slug
      ? [
          {
            name: local(pageCopy(parentSlug).title, lang),
            item: SITE_URL + url(parentSlug, lang),
          },
        ]
      : []),
    ...(path !== "/"
      ? [
          {
            name: local(pageCopy(path).title, lang),
            item: SITE_URL + url(path, lang),
          },
        ]
      : []),
  ];
  const structured: unknown[] = [
    ...(path === "/"
      ? [
          {
            "@type": ["Organization", "LocalBusiness"],
            "@id": orgId,
            name: settings.name,
            url: SITE_URL + "/",
            image: SITE_URL + image("hero-nikah"),
            address: {
              "@type": "PostalAddress",
              streetAddress: "A2-25, Level 2, Sentul Point",
              addressLocality: "Sentul",
              addressRegion: "Kuala Lumpur",
              addressCountry: "MY",
            },
            sameAs: [settings.instagram, settings.facebook, settings.tiktok],
          },
        ]
      : []),
    ...(path !== "/"
      ? [
          {
            "@type": "BreadcrumbList",
            itemListElement: crumbs.map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              ...c,
            })),
          },
        ]
      : []),
    ...([
      "bridal-rental",
      "made-to-measure",
      "bridal-packages",
      "book-appointment",
    ].includes(section) ||
    (section === "collections" &&
      collection &&
      ["nikah", "sanding"].includes(collection.id))
      ? [
          {
            "@type": "Service",
            name: local(pageCopy(path).title, lang),
            description: local(pageCopy(path).description, lang),
            provider: { "@id": orgId },
            areaServed: { "@type": "City", name: "Kuala Lumpur" },
            url: SITE_URL + url(path, lang),
          },
        ]
      : []),
    ...(item && !item.sample
      ? [
          {
            "@type": "Product",
            name: item.name,
            sku: item.ref,
            description: local(item.description, lang),
            image: item.gallery.map((src) => SITE_URL + src),
          },
        ]
      : []),
    ...(article
      ? [
          {
            "@type": "Article",
            headline: local(article.name, lang),
            description: local(article.text, lang),
            image: SITE_URL + article.image,
            mainEntityOfPage: SITE_URL + url(path, lang),
            author: {
              "@type": "Organization",
              name: "KinetiqIT",
              url: "https://kinetiqit.com/",
            },
            inLanguage: lang === "ms" ? "ms-MY" : "en-MY",
          },
        ]
      : []),
  ];
  return (
    <>
      <Site lang={lang} path={path} />
      {!privateRoute(path) && structured.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": structured,
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </>
  );
}
