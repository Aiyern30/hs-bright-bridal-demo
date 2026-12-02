"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  MapPin,
  Pause,
  Play,
  Star,
  CalendarDays,
} from "lucide-react";
import { image, journey, local, url, type Lang } from "@/lib/content";
import { recordUrl } from "@/lib/links";
import { useStore } from "@/lib/store";
import { tr } from "@/lib/i18n";
import { Btn, Heading, Kicker, MediaGallery, Photo } from "./ui";
import { CollectionCards, GownCards } from "./catalogue";
import { SocialLinks } from "./shell";
import { WhatsAppButton } from "./enquiry";

function Hero({ lang }: { lang: Lang }) {
  const { slides } = useStore();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduce = useReducedMotion();
  const active = slides[current] || slides[0];
  useEffect(() => {
    if (paused || focused || reduce || slides.length < 2) return;
    const timer = window.setTimeout(
      () => setCurrent((i) => (i + 1) % slides.length),
      9500,
    );
    return () => window.clearTimeout(timer);
  }, [current, paused, focused, reduce, slides.length]);
  if (!active) return null;
  const change = (by: number) =>
    setCurrent((current + by + slides.length) % slides.length);
  function select(index: number) {
    setCurrent(index);
    setPaused(true);
  }
  const title = local(active.title, lang).split("\n");
  return (
    <section
      className="home-hero"
      aria-roledescription={lang === "ms" ? "karusel" : "carousel"}
      aria-label={lang === "ms" ? "Koleksi pilihan" : "Featured collections"}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={active.id}
          className="hero-layer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.7 }}
        >
          <Photo
            src={active.image}
            alt={local(active.label, lang)}
            priority={current === 0}
            loading="eager"
            sizes="100vw"
            position={active.id === "nikah" ? "center 43%" : undefined}
          />
        </motion.div>
      </AnimatePresence>
      <div className="hero-shade" />
      <div className="wrap hero-content">
        <div className="hero-kicker">
          <span />
          {local(active.label, lang)}
        </div>
        <h1>
          {title[0]}
          {title.length > 1 && (
            <>
              <br />
              <em>{title.slice(1).join(" ")}</em>
            </>
          )}
        </h1>
        <p>
          {lang === "ms"
            ? "Busana pengantin untuk setiap detik istimewa."
            : "Bridal attire for the moments that matter."}
        </p>
        <Btn href={active.href} lang={lang} variant="light">
          {local(active.button, lang)}
        </Btn>
      </div>
      {slides.length > 1 && (
        <div className="wrap hero-controls">
          <div className="hero-index">
            <span>{String(current + 1).padStart(2, "0")}</span>
            <span className="hero-track">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  className={i === current ? "active" : ""}
                  aria-label={local(s.label, lang)}
                  aria-current={i === current ? "true" : undefined}
                  onClick={() => select(i)}
                />
              ))}
            </span>
            <span>{String(slides.length).padStart(2, "0")}</span>
          </div>
          <div className="hero-nav">
            <button
              type="button"
              className="icon pause-hero"
              aria-label={
                paused
                  ? lang === "ms"
                    ? "Mainkan karusel"
                    : "Play slideshow"
                  : lang === "ms"
                    ? "Jeda karusel"
                    : "Pause slideshow"
              }
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
            </button>
            <button
              type="button"
              className="icon"
              aria-label={tr("Previous", lang)}
              onClick={() => {
                change(-1);
                setPaused(true);
              }}
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              className="icon"
              aria-label={tr("Next", lang)}
              onClick={() => {
                change(1);
                setPaused(true);
              }}
            >
              <ChevronRight size={22} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
export function Intro({ lang }: { lang: Lang }) {
  const { settings } = useStore();
  return (
    <section className="section wrap editorial">
      <div className="editorial-image">
        <Photo
          src={image("nikah")}
          alt={
            lang === "ms"
              ? "Inspirasi busana nikah warna gading"
              : "Ivory Malay Nikah styling inspiration"
          }
          sizes="(max-width: 760px) 94vw, 42vw"
        />
        <span>{lang === "ms" ? "Inspirasi Nikah" : "Nikah inspiration"}</span>
      </div>
      <div className="editorial-copy">
        <Kicker>{settings.name} · SENTUL</Kicker>
        <h2>
          {lang === "ms" ? (
            <>
              Perjalanan Pengantin,
              <br />
              <em>Disusun Indah.</em>
            </>
          ) : (
            <>
              Your Bridal Journey,
              <br />
              <em>Beautifully Curated.</em>
            </>
          )}
        </h2>
        <p>
          {lang === "ms"
            ? "Daripada lafaz akad hingga ke pelamin, temui busana yang mencerminkan diri anda. HS BRIGHT menawarkan sewaan, sesi mencuba busana dan tempahan mengikut ukuran di butik Sentul Point."
            : "From your first vows to your moment on the pelamin, find a look that feels like you. Visit HS BRIGHT in Sentul Point for bridal rental, personal fittings and made-to-measure attire."}
        </p>
        <p>
          {lang === "ms"
            ? "Terokai koleksi Nikah dan Sanding, atau tanya kami tentang pakej pengantin untuk meraikan majlis anda."
            : "Explore Nikah and Sanding collections, or talk to us about bridal packages for the celebrations you have planned."}
        </p>
        <Link className="editorial-link" href={url("/about-us", lang)}>
          {tr("Our Story", lang)} <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}
export function PackageCards({ lang }: { lang: Lang }) {
  const s = useStore();
  return (
    <div className="package-grid">
      {s.packages.map((p) => (
        <article key={p.id} className="package-card">
          <Link
            className="package-image"
            href={recordUrl("bridal-packages", p.id, lang)}
          >
            <Photo src={p.image} alt={local(p.name, lang)} />
          </Link>
          <div className="package-content">
            <h3>{local(p.name, lang)}</h3>
            <p>{local(p.text, lang)}</p>
            {p.price && <strong>{p.price}</strong>}
            {p.inclusions.length > 0 && (
              <ul>
                {p.inclusions.map((c, i) => (
                  <li key={i}>{local(c, lang)}</li>
                ))}
              </ul>
            )}
            <Link
              className="editorial-link"
              href={recordUrl("bridal-packages", p.id, lang)}
            >
              {tr("Enquire for Package Details", lang)} <ArrowRight size={16} />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
export function TailorPanel({
  lang,
  servicePage = false,
}: {
  lang: Lang;
  servicePage?: boolean;
}) {
  return (
    <section className="tailor-panel">
      <div className="tailor-image">
        <Photo
          src={image("hero-tailor")}
          alt={
            lang === "ms"
              ? "Inspirasi perincian busana tempahan"
              : "Ivory bridal tailoring inspiration"
          }
          sizes="(max-width: 760px) 100vw, 54vw"
          position="66% center"
        />
      </div>
      <div className="tailor-content">
        <Kicker>{tr("Made-to-Measure", lang)}</Kicker>
        <h2>
          {lang === "ms" ? (
            <>
              Busana Cerminan <em>Diri Anda.</em>
            </>
          ) : (
            <>
              A Design That Feels <em>Uniquely Yours.</em>
            </>
          )}
        </h2>
        <p>
          {lang === "ms"
            ? "Bawa rujukan gaya dan bincangkan ukuran, fabrik, perincian serta sesi mencuba yang sesuai dengan majlis anda. Pilihan sebenar akan disahkan semasa konsultasi."
            : "Bring the shapes, fabrics and details that inspire you. At a tailoring consultation, discuss what can be made to your measurements and how the fittings could work for your date."}
        </p>
        <Btn
          lang={lang}
          href={servicePage ? "/book-appointment" : "/made-to-measure"}
          variant="light"
        >
          {tr(servicePage ? "Book Appointment" : "Made-to-Measure", lang)}
        </Btn>
      </div>
    </section>
  );
}
export function Journey({ lang }: { lang: Lang }) {
  return (
    <section className="section wrap journey">
      <Heading
        label={tr("Bridal Experience", lang)}
        title={
          lang === "ms"
            ? "Daripada konsultasi ke hari istimewa"
            : "The HS BRIGHT Experience"
        }
      />
      <div className="journey-grid">
        {journey.map((item, i) => (
          <article key={i}>
            <div className="journey-image">
              <Photo src={item.image} alt={local(item.title, lang)} />
            </div>
            <span className="journey-index">0{i + 1}</span>
            <h3>{local(item.title, lang)}</h3>
            <p>{local(item.text, lang)}</p>
          </article>
        ))}
      </div>
      <div className="center">
        <Btn href="/book-appointment" lang={lang}>
          {lang === "ms"
            ? "Mulakan Perjalanan Pengantin"
            : "Start Your Bridal Journey"}
        </Btn>
      </div>
    </section>
  );
}
export function Location({
  lang,
  withActions = true,
}: {
  lang: Lang;
  withActions?: boolean;
}) {
  const { settings: s } = useStore();
  const [mapLoaded, setMapLoaded] = useState(false);
  return (
    <section className="section wrap location">
      <div className="store-copy">
        <Kicker>{s.locationLabel}</Kicker>
        <h2>
          {lang === "ms" ? "Lawati" : "Visit"} <em>{s.name}</em>
        </h2>
        <address>
          <MapPin size={19} strokeWidth={1.5} />
          <span>{s.address}</span>
        </address>
        <p className="visit-note">
          <CalendarDays size={18} strokeWidth={1.5} />
          {local(s.appointmentNotice, lang)}
        </p>
        {s.phone && (
          <p>
            <a href={"tel:" + s.phone}>{s.phone}</a>
          </p>
        )}
        {s.email && (
          <p>
            <a href={"mailto:" + s.email}>{s.email}</a>
          </p>
        )}
        <div className="actions">
          <a
            className="btn btn-outline"
            href={s.map}
            target="_blank"
            rel="noreferrer"
          >
            {tr("Get Directions", lang)}
          </a>
          {withActions && (
            <Btn href="/book-appointment" lang={lang}>
              {tr("Book Appointment", lang)}
            </Btn>
          )}
        </div>
        <SocialLinks />
      </div>
      <div className="map-card">
        {mapLoaded ? (
          <iframe
            title={lang === "ms" ? "Peta butik" : "Map of the boutique"}
            src={
              "https://maps.google.com/maps?q=" +
              encodeURIComponent(s.mapQuery) +
              "&z=15&output=embed"
            }
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div className="map-prompt">
            <span className="map-pin">
              <MapPin size={25} />
            </span>
            <h3>{s.locationLabel}</h3>
            <button
              className="btn btn-light"
              onClick={() => setMapLoaded(true)}
            >
              {lang === "ms" ? "Papar Peta Google" : "Load Google Maps"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
export function PublicReviews({ lang }: { lang: Lang }) {
  const { settings: s } = useStore();
  const link = s.reviewUrl || s.map;
  return (
    <section className="review-band">
      <div className="wrap review-inner">
        <Star size={24} strokeWidth={1.2} />
        <div>
          <h2>{lang === "ms" ? "Ulasan Pengantin" : "Customer Love"}</h2>
          {s.rating && s.reviewCount && s.reviewUrl ? (
            <p>
              {s.rating} / 5 · {s.reviewCount}{" "}
              {lang === "ms" ? "Ulasan Google" : "Google Reviews"}
            </p>
          ) : (
            <p>
              {lang === "ms"
                ? "Cari HS BRIGHT di Google Maps untuk membaca ulasan pelanggan."
                : "Find HS BRIGHT on Google Maps to read customer reviews."}
            </p>
          )}
        </div>
        <a
          href={link}
          className="btn btn-outline"
          target="_blank"
          rel="noreferrer"
        >
          {tr(s.reviewUrl ? "View Google reviews" : "Get Directions", lang)}
        </a>
      </div>
    </section>
  );
}
export function ArticleCards({ lang, limit }: { lang: Lang; limit?: number }) {
  const { articles } = useStore();
  return (
    <div className="article-grid">
      {articles.slice(0, limit).map((a) => (
        <Link
          className="article-card"
          key={a.id}
          href={url("/bridal-inspiration/" + a.id, lang)}
        >
          <div>
            <Photo src={a.image} alt={local(a.name, lang)} />
          </div>
          <h3>
            {local(a.name, lang)} <ArrowRight size={18} />
          </h3>
        </Link>
      ))}
    </div>
  );
}
export function FinalCTA({ lang }: { lang: Lang }) {
  return (
    <section className="section final-cta">
      <div className="wrap center">
        <h2>
          {lang === "ms" ? (
            <>
              Temui Busana yang <em>Mencerminkan Diri Anda.</em>
            </>
          ) : (
            <>
              Let’s Find the Dress That <em>Feels Like You.</em>
            </>
          )}
        </h2>
        <div className="actions">
          <Btn href="/collections" lang={lang} variant="outline">
            {tr("Explore Collections", lang)}
          </Btn>
          <Btn href="/book-appointment" lang={lang}>
            {tr("Book Appointment", lang)}
          </Btn>
          <WhatsAppButton lang={lang} />
        </div>
      </div>
    </section>
  );
}
export function Home({ lang }: { lang: Lang }) {
  const s = useStore();
  const gallery = s.gallery
    .slice(0, 6)
    .map((a) => ({ src: a.image, alt: local(a.alt, lang) }));
  const social = s.socialGallery
    .map((id) => s.gallery.find((img) => img.id === id))
    .filter((g) => g !== undefined);
  const featured = [
    ...s.gowns.filter((g) => !g.sample),
    ...s.gowns.filter((g) => g.sample),
  ].slice(0, 4);
  return (
    <>
      <Hero lang={lang} />
      <Intro lang={lang} />
      <section className="section section-soft">
        <div className="wrap">
          <div className="section-top">
            <Heading
              title={
                lang === "ms"
                  ? "Terokai Koleksi Kami"
                  : "Explore Our Collections"
              }
            />
            <Btn href="/collections" lang={lang} variant="outline">
              {tr("Explore Collections", lang)}
            </Btn>
          </div>
          <CollectionCards lang={lang} items={s.collections.slice(0, 6)} />
        </div>
      </section>
      {featured.length > 0 && (
        <section className="section wrap">
          <div className="section-top">
            <Heading
              label={tr("The Bridal Edit", lang)}
              title={tr("Featured Bridal Designs", lang)}
              description={
                featured.some((g) => g.sample)
                  ? lang === "ms"
                    ? "Rekaan demo ialah inspirasi gaya. Tanya butik tentang rekaan sebenar."
                    : "Demo designs are styling inspiration. Ask the boutique about current designs."
                  : undefined
              }
            />
            <Btn href="/gowns" lang={lang} variant="outline">
              {tr("View All Designs", lang)}
            </Btn>
          </div>
          <GownCards items={featured} lang={lang} />
        </section>
      )}
      <section className="section section-soft">
        <div className="wrap">
          <Heading
            title={tr("Bridal Packages", lang)}
            description={
              lang === "ms"
                ? "Bincangkan keperluan busana untuk setiap majlis anda."
                : "Discuss outfit options for each of your celebrations."
            }
          />
          <PackageCards lang={lang} />
        </div>
      </section>
      <TailorPanel lang={lang} />
      <Journey lang={lang} />
      <section className="section section-soft">
        <div className="wrap">
          <div className="section-top">
            <Heading title={tr("Bridal Gallery", lang)} />
            <Btn lang={lang} href="/bridal-gallery" variant="outline">
              {tr("Bridal Gallery", lang)}
            </Btn>
          </div>
          <MediaGallery images={gallery} lang={lang} />
        </div>
      </section>
      <PublicReviews lang={lang} />
      <section className="section wrap">
        <div className="section-top">
          <Heading title={tr("Bridal Inspiration", lang)} />
          <Btn lang={lang} href="/bridal-inspiration" variant="outline">
            {lang === "ms" ? "Semua Artikel" : "All Articles"}
          </Btn>
        </div>
        <ArticleCards lang={lang} limit={3} />
      </section>
      <div className="section-soft">
        <Location lang={lang} />
      </div>
      {s.settings.instagram && (
        <section className="section wrap instagram">
          <div className="section-top">
            <Heading
              title={
                lang === "ms"
                  ? "HS BRIGHT di Instagram"
                  : "HS BRIGHT on Instagram"
              }
            />
            <a
              className="editorial-link"
              href={s.settings.instagram}
              target="_blank"
              rel="noreferrer"
            >
              <Instagram size={19} /> @hs_bright
            </a>
          </div>
          <MediaGallery
            images={social.map((a) => ({
              src: a.image,
              alt: local(a.alt, lang),
            }))}
            lang={lang}
          />
          <p className="small-note">
            {lang === "ms"
              ? "Imej inspirasi untuk demo."
              : "Inspiration images for this demo."}
          </p>
        </section>
      )}
      <FinalCTA lang={lang} />
    </>
  );
}
