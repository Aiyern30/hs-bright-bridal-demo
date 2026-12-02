"use client";

import Link from "next/link";
import { publicPath } from "@/lib/hosting";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { articles, b, faqs, image, local, url, type Lang } from "@/lib/content";
import { useStore } from "@/lib/store";
import { pages, pageCopy, routes, privateRoute } from "@/lib/routes";
import { recordUrl } from "@/lib/links";
import { tr } from "@/lib/i18n";
import {
  Home,
  Intro,
  Journey,
  Location,
  ArticleCards,
  FinalCTA,
  PackageCards,
  TailorPanel,
} from "./home";
import { Booking } from "./booking";
import {
  Catalogue,
  CollectionCards,
  CollectionDetail,
  GownCards,
  GownDetail,
  Removed,
} from "./catalogue";
import { EnquiryForm, WhatsAppButton } from "./enquiry";
import { Workspace } from "./dashboard";
import { Shell } from "./shell";
import {
  Btn,
  Heading,
  MediaGallery,
  PackageSelector,
  PageHero,
  Photo,
} from "./ui";

const queryChange = "hsb-query-change";
function notifyQuery() {
  window.dispatchEvent(new Event(queryChange));
}
function ObserveQuery() {
  const params = useSearchParams();
  useEffect(() => notifyQuery(), [params]);
  return null;
}
function listenQuery(notify: () => void) {
  window.addEventListener(queryChange, notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener(queryChange, notify);
    window.removeEventListener("popstate", notify);
  };
}
const getQuery = () => window.location.search;
function useQuery() {
  return new URLSearchParams(
    useSyncExternalStore(listenQuery, getQuery, () => ""),
  );
}
export function Site({ lang, path }: { lang: Lang; path: string }) {
  return (
    <Shell lang={lang} path={path}>
      <Suspense>
        <ObserveQuery />
      </Suspense>
      <PageContent lang={lang} path={path} />
    </Shell>
  );
}
function PageContent({ lang, path }: { lang: Lang; path: string }) {
  const s = useStore();
  const q = useQuery();
  const [, section, slug] = path.split("/");
  const copy = pageCopy(path);
  const title = local(copy.title, lang),
    description = local(copy.description, lang);
  const parent = {
    path: "/bridal-inspiration",
    label: tr("Bridal Inspiration", lang),
  };
  if (path === "/") return <Home lang={lang} />;
  if (section === "admin" || section === "account")
    return <Workspace type={section} slug={slug || ""} lang={lang} />;
  const item = slug || q.get("item");
  if (section === "collections" && item)
    return <CollectionDetail key={item} id={item} lang={lang} />;
  if (section === "gowns" && item)
    return <GownDetail key={item} id={item} lang={lang} />;
  if (section === "bridal-packages" && item)
    return <PackageDetail id={item} lang={lang} />;
  if (section === "bridal-inspiration" && slug) {
    const article = articles.find((a) => a.id === slug);
    if (!article) return <Removed lang={lang} type={parent.path} />;
    return (
      <>
        <PageHero
          lang={lang}
          title={title}
          parent={parent}
          src={article.image}
        />
        <article className="section wrap prose measure">
          <p>{local(article.text, lang)}</p>
          <Btn lang={lang} href="/collections">
            {tr("Explore Collections", lang)}
          </Btn>
        </article>
        <section className="wrap section">
          <Heading
            title={
              lang === "ms"
                ? "Lebih Banyak Inspirasi"
                : "More Bridal Inspiration"
            }
          />
          <ArticleCards lang={lang} limit={3} />
        </section>
      </>
    );
  }
  if (path === "/book-appointment")
    return (
      <>
        <PageHero lang={lang} title={title} description={description} />
        <Booking
          key={q.toString()}
          lang={lang}
          presetType={q.get("type") || ""}
          presetCollection={q.get("collection") || ""}
          presetGown={q.get("gown") || ""}
        />
      </>
    );
  if (path === "/collections")
    return (
      <>
        <PageHero
          lang={lang}
          title={title}
          description={description}
          src={image("hero-sanding")}
        />
        <section className="section wrap">
          <CollectionCards lang={lang} items={s.collections} />
        </section>
        <FinalCTA lang={lang} />
      </>
    );
  if (path === "/gowns")
    return (
      <>
        <PageHero lang={lang} title={title} description={description} />
        <Catalogue lang={lang} />
        <FinalCTA lang={lang} />
      </>
    );
  if (path === "/bridal-packages")
    return (
      <>
        <PageHero
          lang={lang}
          title={title}
          description={description}
          src={image("hero-sanding")}
        />
        <section className="section wrap">
          <PackageCards lang={lang} />
        </section>
        <FinalCTA lang={lang} />
      </>
    );
  if (path === "/bridal-gallery")
    return (
      <>
        <PageHero
          lang={lang}
          title={title}
          description={description}
          src={image("hero-nikah")}
        />
        <section className="section wrap">
          <p className="small-note">
            {lang === "ms" ? "Galeri demonstrasi." : "Demonstration gallery."}
          </p>
          <MediaGallery
            lang={lang}
            images={s.gallery.map((a) => ({
              src: a.image,
              alt: local(a.alt, lang),
            }))}
          />
        </section>
        <FinalCTA lang={lang} />
      </>
    );
  if (path === "/bridal-inspiration")
    return (
      <>
        <PageHero
          lang={lang}
          title={title}
          description={description}
          src={image("hero-nikah")}
        />
        <section className="section wrap">
          <ArticleCards lang={lang} />
        </section>
      </>
    );
  if (path === "/bridal-rental" || path === "/made-to-measure")
    return (
      <Service
        lang={lang}
        type={path === "/bridal-rental" ? "Rental" : "Made-to-measure"}
      />
    );
  if (path === "/our-process" || path === "/bridal-experience")
    return (
      <>
        <PageHero
          lang={lang}
          title={title}
          description={description}
          src={image("hero-tailor")}
        />
        <Journey lang={lang} />
        <section className="section-soft section">
          <div className="wrap measure">
            <Heading
              title={
                lang === "ms"
                  ? "Persediaan untuk sesi mencuba"
                  : "Preparing for your fitting"
              }
            />
            <p>
              {lang === "ms"
                ? "Bawa tarikh majlis, rujukan gaya dan maklumat lokasi. Tanyakan tentang saiz, pilihan padanan serta masa pengambilan yang sesuai."
                : "Bring your wedding date, style references and venue details. Ask about sizing, coordinating outfits and pickup timing."}
            </p>
            <Btn
              lang={lang}
              href={
                path === "/our-process" ? "/book-appointment" : "/our-process"
              }
            >
              {tr(
                path === "/our-process" ? "Book Appointment" : "Our Process",
                lang,
              )}
            </Btn>
          </div>
        </section>
      </>
    );
  if (path === "/about-us")
    return (
      <>
        <PageHero
          lang={lang}
          title={title}
          description={description}
          src={image("hero-nikah")}
        />
        <Intro lang={lang} />
        <div className="section-soft">
          <Location lang={lang} />
        </div>
        <FinalCTA lang={lang} />
      </>
    );
  if (path === "/contact")
    return (
      <>
        <PageHero lang={lang} title={title} description={description} />
        <Location lang={lang} />
        <section className="section section-soft" id="enquiry">
          <div className="measure wrap">
            <Heading title={tr("General enquiry", lang)} />
            <EnquiryForm
              key={q.get("message") || ""}
              lang={lang}
              prefill={q.get("message")?.slice(0, 2000)}
            />
          </div>
        </section>
      </>
    );
  if (path === "/faq")
    return (
      <>
        <PageHero lang={lang} title={title} description={description} />
        <section className="section wrap measure faq">
          {faqs.map(([question, answer]) => (
            <details key={question[0]}>
              <summary>{local(question, lang)}</summary>
              <p>{local(answer, lang)}</p>
            </details>
          ))}
          <Btn href="/contact" lang={lang} variant="outline">
            {tr("Contact", lang)}
          </Btn>
        </section>
      </>
    );
  if (path === "/search")
    return <SearchPage lang={lang} query={q.get("q") || ""} />;
  if (path === "/sitemap")
    return (
      <>
        <PageHero lang={lang} title={title} description={description} />
        <section className="section wrap sitemap-list">
          {routes
            .filter(
              (route) => !privateRoute(route) && !route.startsWith("/gowns/"),
            )
            .map((route) => (
              <Link key={route} href={url(route, lang)}>
                {route === "/"
                  ? tr("Home", lang)
                  : local(pageCopy(route).title, lang)}
                <ArrowRight size={17} />
              </Link>
            ))}
        </section>
      </>
    );
  return <SimplePage lang={lang} path={path as keyof typeof pages} />;
}
function PackageDetail({ id, lang }: { id: string; lang: Lang }) {
  const s = useStore();
  const p = s.packages.find((a) => a.id === id);
  if (!p) return <Removed lang={lang} type="/bridal-packages" />;
  return (
    <>
      <PageHero
        lang={lang}
        title={local(p.name, lang)}
        description={local(p.text, lang)}
        src={p.image}
        parent={{
          path: "/bridal-packages",
          label: tr("Bridal Packages", lang),
        }}
      />
      <section className="section wrap package-detail">
        <div>
          <Heading
            title={lang === "ms" ? "Kandungan Pakej" : "Package Inclusions"}
          />
          {p.inclusions.length ? (
            <ul className="prose">
              {p.inclusions.map((line, i) => (
                <li key={i}>{local(line, lang)}</li>
              ))}
            </ul>
          ) : (
            <p>
              {lang === "ms"
                ? "Tanya butik tentang kandungan pakej yang terkini dan pilihan untuk majlis anda."
                : "Ask the boutique for current inclusions and options for each event."}
            </p>
          )}
          {p.price && (
            <p>
              <strong>{p.price}</strong>
            </p>
          )}
          <div className="actions">
            <Btn
              href={
                url("/contact", lang) +
                "?message=" +
                encodeURIComponent(local(p.name, lang)) +
                "#enquiry"
              }
              lang={lang}
            >
              {tr("Enquire for Package Details", lang)}
            </Btn>
            <WhatsAppButton
              lang={lang}
              details={{ package: local(p.name, lang) }}
            />
          </div>
        </div>
        <div>
          <PackageSelector
            lang={lang}
            label={tr("Packages", lang)}
            options={s.packages.map((a) => ({
              value: a.id,
              label: local(a.name, lang),
            }))}
            value={id}
            onChange={(id) => {
              window.location.href = publicPath(
                recordUrl("bridal-packages", id, lang),
              );
            }}
          />
        </div>
      </section>
      <div className="section section-soft">
        <div className="wrap">
          <PackageCards lang={lang} />
        </div>
      </div>
    </>
  );
}
function Service({
  lang,
  type,
}: {
  lang: Lang;
  type: "Rental" | "Made-to-measure";
}) {
  const rental = type === "Rental";
  const copy = pages[rental ? "/bridal-rental" : "/made-to-measure"];
  const details = rental
    ? [
        b("Choose your event", "Pilih majlis anda"),
        b(
          "Explore Nikah, Sanding or reception styles. Ask the boutique about coordinating with the groom’s attire.",
          "Terokai gaya Nikah, Sanding atau resepsi. Tanya butik tentang padanan dengan busana pengantin lelaki.",
        ),
        b("Discuss the rental", "Bincangkan sewaan"),
        b(
          "Confirm actual availability, package inclusions, fitting arrangements and rental terms directly with HS BRIGHT.",
          "Sahkan ketersediaan, kandungan pakej, sesi mencuba dan terma sewaan dengan HS BRIGHT.",
        ),
      ]
    : [
        b("Bring your inspiration", "Bawa inspirasi anda"),
        b(
          "Share shapes, fabrics and details you would like to discuss with the boutique.",
          "Kongsikan potongan, fabrik dan perincian yang ingin dibincangkan dengan butik.",
        ),
        b("Plan your fittings", "Rancang sesi mencuba"),
        b(
          "Discuss measurements, tailoring options, lead times and your final fitting during consultation.",
          "Bincangkan ukuran, pilihan jahitan, tempoh persediaan dan sesi mencuba terakhir semasa konsultasi.",
        ),
      ];
  return (
    <>
      <PageHero
        lang={lang}
        title={local(copy[0], lang)}
        description={local(copy[1], lang)}
        src={image(rental ? "hero-nikah" : "hero-tailor")}
      />
      <section className="section wrap editorial">
        <div className="editorial-image">
          <Photo
            src={image(rental ? "sanding" : "tailoring-detail")}
            alt={local(details[0], lang)}
          />
        </div>
        <div className="editorial-copy">
          <h2>{local(details[0], lang)}</h2>
          <p>{local(details[1], lang)}</p>
          <h3>{local(details[2], lang)}</h3>
          <p>{local(details[3], lang)}</p>
          <Btn
            lang={lang}
            href={
              url("/book-appointment", lang) +
              "?type=" +
              encodeURIComponent(
                rental
                  ? "Bridal Rental Consultation"
                  : "Made-to-Measure Consultation",
              )
            }
          >
            {tr("Book Appointment", lang)}
          </Btn>
        </div>
      </section>
      {rental ? (
        <Catalogue
          lang={lang}
          service={type}
          title={lang === "ms" ? "Inspirasi Sewaan" : "Rental Inspiration"}
        />
      ) : (
        <TailorPanel lang={lang} servicePage />
      )}
      <FinalCTA lang={lang} />
    </>
  );
}
function SearchPage({ lang, query }: { lang: Lang; query: string }) {
  const s = useStore();
  const q = query.trim().toLowerCase();
  const allGowns = q
    ? s.gowns.filter((g) =>
        [g.name, g.ref, g.colour, g.event, tr(g.colour, lang)].some((v) =>
          v.toLowerCase().includes(q),
        ),
      )
    : [];
  const allCollections = q
    ? s.collections.filter((c) =>
        c.name.some((n) => n.toLowerCase().includes(q)),
      )
    : [];
  const copy = pages["/search"];
  return (
    <>
      <PageHero
        lang={lang}
        title={local(copy[0], lang)}
        description={local(copy[1], lang)}
      />
      <section className="section wrap">
        <form
          key={query}
          className="search-line"
          action={publicPath(url("/search", lang))}
        >
          <input
            name="q"
            aria-label={tr("Search by name or reference", lang)}
            defaultValue={query}
            placeholder={tr("Search by name or reference", lang)}
          />
          <button className="icon" aria-label={tr("Search", lang)}>
            <Search size={22} />
          </button>
        </form>
        {allCollections.length > 0 && (
          <CollectionCards items={allCollections} lang={lang} />
        )}
        {allGowns.length > 0 && <GownCards items={allGowns} lang={lang} />}
        {q && allGowns.length + allCollections.length === 0 && (
          <p className="empty">{tr("No matches", lang)}</p>
        )}
        {!q && (
          <Btn href="/gowns" lang={lang} variant="outline">
            {tr("View All Designs", lang)}
          </Btn>
        )}
      </section>
    </>
  );
}
function SimplePage({ lang, path }: { lang: Lang; path: keyof typeof pages }) {
  const [title, description] = pages[path];
  return (
    <>
      <PageHero
        title={local(title, lang)}
        description={local(description, lang)}
        lang={lang}
      />
      <article className="section wrap measure prose">
        {path === "/about-this-demo" && (
          <>
            <h2>
              {lang === "ms"
                ? "Demonstrasi oleh KinetiqIT"
                : "A KinetiqIT demonstration"}
            </h2>
            <p>
              {lang === "ms"
                ? "Demo butik HS BRIGHT ini menggunakan imej janaan dan rekod contoh untuk menunjukkan katalog, halaman koleksi dan paparan pakej."
                : "This boutique demo for HS BRIGHT uses generated imagery and sample records to present collection pages, bridal designs and package information."}
            </p>
            <p>
              {lang === "ms"
                ? "Aliran janji temu, pertanyaan dan ruang pelanggan menggunakan storan pelayar. Pentadbir demo boleh mengubah kandungan dan status permohonan. Butang WhatsApp menggunakan nombor butik apabila ditetapkan."
                : "The appointment, enquiry and customer flows use browser storage. The demo admin can edit content and update requests. The WhatsApp button uses a boutique number when configured."}
            </p>
            <p>
              {lang === "ms"
                ? "Dibina dengan Next.js, React dan TypeScript, dengan metadata dwibahasa, peta laman dan data berstruktur."
                : "Built with Next.js, React and TypeScript, with bilingual metadata, a sitemap and structured data."}
            </p>
            <div className="actions">
              <a className="btn btn-dark" href="https://kinetiqit.com/projects">
                {lang === "ms"
                  ? "Lihat projek KinetiqIT"
                  : "Explore KinetiqIT Projects"}
              </a>
              <Btn lang={lang} href="/admin" variant="outline">
                {tr("Admin demo", lang)}
              </Btn>
            </div>
          </>
        )}
        {path === "/privacy-policy" && (
          <p>
            {lang === "ms"
              ? "Senarai simpanan, profil, janji temu dan pertanyaan disimpan secara setempat dalam pelayar. Gunakan butiran contoh. Padam data laman dalam tetapan pelayar untuk mengosongkan rekod. Peta dan pautan sosial membawa anda ke perkhidmatan luar."
              : "Wishlist items, profile, appointments and enquiries are stored locally in the browser. Use sample details. Clear site data in browser settings to remove those records. Map and social links use external services."}
          </p>
        )}
        {path === "/terms-of-use" && (
          <p>
            {lang === "ms"
              ? "Laman ini ialah demonstrasi. Rekaan bertanda demo ialah konsep gaya. Permohonan disimpan dalam pelayar. Hubungi HS BRIGHT melalui saluran rasmi untuk membuat urusan sebenar."
              : "This website is a demonstration. Designs marked demo are styling concepts. Requests are stored in the browser. Contact HS BRIGHT through an official channel for actual arrangements."}
          </p>
        )}
        {path === "/rental-policy" && (
          <>
            <p>
              {lang === "ms"
                ? "Hubungi butik untuk mengesahkan harga, deposit, tempoh sewaan, perubahan, pemulangan dan pembatalan sebelum membuat tempahan."
                : "Ask the boutique to confirm current pricing, deposits, rental duration, alterations, returns and cancellation terms before making a reservation."}
            </p>
            <Btn href="/contact" lang={lang}>
              {tr("Enquire for Details", lang)}
            </Btn>
          </>
        )}
      </article>
    </>
  );
}
export function MissingPage({ lang }: { lang: Lang }) {
  return (
    <Shell lang={lang} path="/">
      <section className="section wrap center missing-page">
        <MapPin size={29} />
        <p>404</p>
        <h1>
          {lang === "ms"
            ? "Halaman ini tidak ditemui."
            : "This page couldn’t be found."}
        </h1>
        <Btn lang={lang} href="/">
          {tr("Home", lang)}
        </Btn>
      </section>
    </Shell>
  );
}
