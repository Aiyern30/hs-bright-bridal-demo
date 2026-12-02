"use client";

import Link from "next/link";
import { publicPath } from "@/lib/hosting";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
} from "motion/react";
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  Heart,
  Menu,
  ChevronDown,
  Instagram,
  Facebook,
  ExternalLink,
  MapPin,
  X,
  Music2,
  LogIn,
} from "lucide-react";
import { b, image, local, url, type Lang } from "@/lib/content";
import { tr } from "@/lib/i18n";
import { recordUrl } from "@/lib/links";
import { useStore } from "@/lib/store";
import { Btn, Modal, Photo } from "./ui";
import { useStorefrontMotion } from "./storefront-motion";
import { privateRoute } from "@/lib/routes";

const main = [
  ["Home", "/"],
  ["Collections", "/collections"],
  ["Bridal Rental", "/bridal-rental"],
  ["Made-to-Measure", "/made-to-measure"],
  ["Packages", "/bridal-packages"],
  ["Our Story", "/about-us"],
];
export function Wordmark({ lang }: { lang: Lang }) {
  const s = useStore();
  return (
    <Link
      href={url("/", lang)}
      className="wordmark"
      aria-label={s.settings.name + " · " + tr("Home", lang)}
    >
      <span>{s.settings.name}</span>
      <small>{lang === "ms" ? "BUTIK PENGANTIN" : "BRIDAL BOUTIQUE"}</small>
    </Link>
  );
}
export function SocialLinks() {
  const { settings: s } = useStore();
  return (
    <div className="social-links">
      {s.instagram && (
        <a
          href={s.instagram}
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram"
        >
          <Instagram size={18} />
        </a>
      )}
      {s.facebook && (
        <a
          href={s.facebook}
          target="_blank"
          rel="noreferrer"
          aria-label="Facebook"
        >
          <Facebook size={18} />
        </a>
      )}
      {s.tiktok && (
        <a href={s.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok">
          <Music2 size={18} />
        </a>
      )}
    </div>
  );
}
function LocaleSwitch({ lang, path }: { lang: Lang; path: string }) {
  return (
    <div className="locale-switch" aria-label={tr("Language", lang)}>
      <Link
        href={url(path, "en")}
        className={lang === "en" ? "active" : ""}
        aria-current={lang === "en" ? "page" : undefined}
        hrefLang="en"
        lang="en"
        aria-label="English"
      >
        EN
      </Link>
      <span aria-hidden>/</span>
      <Link
        href={url(path, "ms")}
        className={lang === "ms" ? "active" : ""}
        aria-current={lang === "ms" ? "page" : undefined}
        hrefLang="ms"
        lang="ms"
        aria-label="Bahasa Malaysia"
      >
        BM
      </Link>
    </div>
  );
}
function CollectionsMenu({
  lang,
  path,
  close,
}: {
  lang: Lang;
  path: string;
  close: () => void;
}) {
  const { collections } = useStore();
  const reduce = useReducedMotion();
  const present = useIsPresent();
  return (
    <motion.div
      id="collections-menu"
      className="mega-menu"
      inert={!present}
      aria-hidden={!present || undefined}
      initial={{ opacity: 0, y: reduce ? 0 : -9 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduce ? 0 : -6 }}
      transition={{
        duration: reduce ? 0 : present ? 0.28 : 0.16,
        ease: "easeOut",
      }}
    >
      <div className="mega-inner">
        <div className="mega-intro">
          <h2>{lang === "ms" ? "Koleksi pengantin" : "Bridal collections"}</h2>
          <p>
            {lang === "ms"
              ? "Cari busana untuk akad, resepsi dan setiap detik di antaranya."
              : "Find your look for the ceremony, the reception and every moment in between."}
          </p>
          <Link
            className="mega-all"
            href={url("/collections", lang)}
            onClick={close}
          >
            {lang === "ms" ? "Lihat semua koleksi" : "View all collections"}
            <ArrowRight size={16} />
          </Link>
        </div>
        <ul className="mega-links">
          {collections.slice(0, 8).map((collection) => (
            <li key={collection.id}>
              <Link
                href={recordUrl("collections", collection.id, lang)}
                onClick={close}
                className="mega-item"
                aria-current={
                  path === "/collections/" + collection.id ? "page" : undefined
                }
              >
                <span className="mega-thumb">
                  <Photo src={collection.image} alt="" sizes="64px" />
                </span>
                <span>{local(collection.name, lang)}</span>
                <ArrowUpRight size={16} strokeWidth={1.55} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <Link
          className="mega-feature"
          href={url("/bridal-gallery", lang)}
          onClick={close}
        >
          <Photo
            src={image("hero-tailor")}
            alt=""
            sizes="340px"
            position="72% 48%"
          />
          <span>
            {lang === "ms" ? "Galeri pengantin" : "Bridal gallery"}
            <ArrowUpRight size={18} strokeWidth={1.55} />
          </span>
        </Link>
      </div>
    </motion.div>
  );
}
export function Header({ lang, path }: { lang: Lang; path: string }) {
  const [solid, setSolid] = useState(false);
  const [panel, setPanel] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const s = useStore();
  useEffect(() => {
    const listener = () => setSolid(window.scrollY > 30);
    listener();
    window.addEventListener("scroll", listener, { passive: true });
    return () => window.removeEventListener("scroll", listener);
  }, []);
  const home = path === "/";
  const staffLoginLabel =
    lang === "ms" ? "Log masuk kakitangan" : "Staff Login";
  const staffLoginUrl = url("/staff/login", lang);
  return (
    <>
      <div className="announcement">
        <MapPin size={13} />
        <span>{s.settings.locationLabel}</span>
        <span className="announcement-dot" />{" "}
        <span>{local(s.settings.appointmentNotice, lang)}</span>
      </div>
      <header
        className={
          "site-header " +
          (home && !solid && !panel ? "header-over" : "header-solid") +
          (home ? " header-home" : "")
        }
        onClickCapture={(e) => {
          if (
            panel &&
            e.target instanceof Element &&
            !e.target.closest(".nav-collection")
          ) {
            setPanel(false);
          }
        }}
      >
        <div className="header-inner">
          <button
            className="icon mobile-menu"
            onClick={() => setMobile(true)}
            aria-label={tr("Menu", lang)}
          >
            <Menu size={24} />
          </button>
          <Wordmark lang={lang} />
          <nav
            className="main-nav"
            aria-label={lang === "ms" ? "Navigasi utama" : "Main navigation"}
          >
            {main.map(([label, href]) =>
              href === "/collections" ? (
                <div
                  className="nav-collection"
                  key={href}
                  onBlur={(e) => {
                    if (
                      panel &&
                      e.relatedTarget &&
                      !e.currentTarget.contains(e.relatedTarget)
                    ) {
                      setPanel(false);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (panel && e.key === "Escape") {
                      setPanel(false);
                      document
                        .getElementById("collections-menu-toggle")
                        ?.focus();
                    }
                  }}
                >
                  <Link
                    href={url(href, lang)}
                    aria-current={path === href ? "page" : undefined}
                  >
                    {tr(label, lang)}
                  </Link>
                  <button
                    id="collections-menu-toggle"
                    aria-label={
                      lang === "ms"
                        ? "Buka menu koleksi"
                        : "Open collections menu"
                    }
                    aria-controls="collections-menu"
                    aria-expanded={panel}
                    onClick={() => setPanel((open) => !open)}
                  >
                    <ChevronDown size={13} />
                  </button>
                  <AnimatePresence initial={false}>
                    {panel && (
                      <CollectionsMenu
                        key="collections"
                        lang={lang}
                        path={path}
                        close={() => setPanel(false)}
                      />
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  className={path === href ? "current" : ""}
                  href={url(href, lang)}
                  key={href}
                  aria-current={path === href ? "page" : undefined}
                >
                  {tr(label, lang)}
                </Link>
              ),
            )}
          </nav>
          <div className="nav-actions">
            <button
              aria-label={tr("Search", lang)}
              className="icon"
              onClick={() => setSearch(true)}
            >
              <Search size={20} strokeWidth={1.55} />
            </button>
            <Link
              className="icon wish-link"
              href={url("/account/saved-gowns", lang)}
              aria-label={tr("Wishlist", lang)}
            >
              <Heart size={21} strokeWidth={1.55} />
              {s.saved.length + s.savedCollections.length > 0 && (
                <span>{s.saved.length + s.savedCollections.length}</span>
              )}
            </Link>
            <div className="nav-locale">
              <LocaleSwitch lang={lang} path={path} />
            </div>
            <Link
              className="nav-staff-login"
              href={staffLoginUrl}
              aria-label={staffLoginLabel}
            >
              <LogIn size={16} strokeWidth={1.55} aria-hidden="true" />
              <span>{staffLoginLabel}</span>
            </Link>
            <Link className="nav-book" href={url("/book-appointment", lang)}>
              {tr("Book Appointment", lang)}
            </Link>
          </div>
        </div>
      </header>
      {panel && (
        <button
          className="nav-dismiss"
          aria-label={tr("Close", lang)}
          onClick={() => setPanel(false)}
          tabIndex={-1}
        >
          <X className="sr-only" />
        </button>
      )}
      <Modal
        open={mobile}
        onOpenChange={setMobile}
        lang={lang}
        title={s.settings.name}
        className="mobile-drawer"
      >
        <div className="mobile-links">
          {main.map(([label, href]) => (
            <Link
              key={href}
              href={url(href, lang)}
              onClick={() => setMobile(false)}
            >
              {tr(label, lang)}
            </Link>
          ))}
          <Link
            className="mobile-staff-login"
            href={staffLoginUrl}
            onClick={() => setMobile(false)}
          >
            <LogIn size={17} aria-hidden="true" />
            {staffLoginLabel}
          </Link>
        </div>
        <div className="drawer-collections">
          <h3>{lang === "ms" ? "Koleksi" : "Collections"}</h3>
          {s.collections.map((c) => (
            <Link
              key={c.id}
              href={recordUrl("collections", c.id, lang)}
              onClick={() => setMobile(false)}
            >
              {local(c.name, lang)}
            </Link>
          ))}
        </div>
        <LocaleSwitch lang={lang} path={path} />
        <Btn href="/book-appointment" lang={lang}>
          {tr("Book Appointment", lang)}
        </Btn>
      </Modal>
      <Modal
        open={search}
        onOpenChange={setSearch}
        title={tr("Search", lang)}
        lang={lang}
      >
        <form className="search-line" action={publicPath(url("/search", lang))}>
          <input
            name="q"
            aria-label={tr("Search by name or reference", lang)}
            placeholder={tr("Search by name or reference", lang)}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <button className="icon" aria-label={tr("Search", lang)}>
            <Search size={23} />
          </button>
        </form>
        {query.trim() && (
          <div className="quick-search">
            {s.gowns
              .filter((g) =>
                (g.name + " " + g.ref)
                  .toLowerCase()
                  .includes(query.trim().toLowerCase()),
              )
              .slice(0, 4)
              .map((g) => (
                <Link
                  key={g.id}
                  href={recordUrl("gowns", g.id, lang)}
                  onClick={() => setSearch(false)}
                >
                  {g.name}
                  <small>{g.ref}</small>
                </Link>
              ))}
          </div>
        )}
      </Modal>
    </>
  );
}

export function Footer({ lang, path }: { lang: Lang; path: string }) {
  const { settings: s } = useStore();
  const footer = [
    [
      b("Discover", "Terokai"),
      [
        ["Collections", "/collections"],
        ["Bridal Rental", "/bridal-rental"],
        ["Made-to-Measure", "/made-to-measure"],
        ["Bridal Packages", "/bridal-packages"],
        ["Our Story", "/about-us"],
      ],
    ],
    [
      b("Your Visit", "Lawatan Anda"),
      [
        ["Book Appointment", "/book-appointment"],
        ["Contact", "/contact"],
        ["FAQ", "/faq"],
        ["Account", "/account"],
        ["About This Demo", "/about-this-demo"],
      ],
    ],
  ] as const;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Wordmark lang={lang} />
            <p>{local(s.tagline, lang)}</p>
            <SocialLinks />
          </div>
          {footer.map(([name, links]) => (
            <div className="footer-linkgroup" key={name[0]}>
              <h2>{local([name[0], name[1]], lang)}</h2>
              {links.map(([label, href]) => (
                <Link key={href} href={url(href, lang)}>
                  {tr(label, lang)}
                </Link>
              ))}
            </div>
          ))}
          <div className="footer-linkgroup">
            <h2>{tr("Visit the Boutique", lang)}</h2>
            <address>{s.address}</address>
            <p>{local(s.appointmentNotice, lang)}</p>
            <a href={s.map} target="_blank" rel="noreferrer">
              {tr("Get Directions", lang)} <ExternalLink size={13} />
            </a>
            <LocaleSwitch lang={lang} path={path} />
          </div>
        </div>
        <div className="footer-bottom">
          <div>
            <span>© {s.name}</span>
            <Link href={url("/privacy-policy", lang)}>
              {tr("Privacy", lang)}
            </Link>
            <Link href={url("/terms-of-use", lang)}>
              {tr("Terms of Use", lang)}
            </Link>
            <Link href={url("/rental-policy", lang)}>
              {tr("Rental Policy", lang)}
            </Link>
            <Link href={url("/sitemap", lang)}>{tr("Sitemap", lang)}</Link>
            <Link href={url("/staff/login", lang)}>
              {lang === "ms" ? "Ruang kakitangan" : "Staff workspace"}
            </Link>
          </div>
          <a href="https://kinetiqit.com/" target="_blank" rel="noreferrer">
            Designed & Developed by KinetiqIT.
          </a>
        </div>
      </div>
    </footer>
  );
}
export function Shell({
  lang,
  path,
  children,
}: {
  lang: Lang;
  path: string;
  children: ReactNode;
}) {
  const shell = useRef<HTMLDivElement>(null);
  useStorefrontMotion(shell, path, !privateRoute(path));
  useEffect(() => {
    document.documentElement.lang = lang === "ms" ? "ms-MY" : "en-MY";
  }, [lang]);
  return (
    <div ref={shell} lang={lang === "ms" ? "ms-MY" : "en-MY"}>
      <a className="skip-link" href="#main">
        {lang === "ms" ? "Langkau ke kandungan" : "Skip to content"}
      </a>
      <Header lang={lang} path={path} />
      <main id="main">{children}</main>
      <Footer lang={lang} path={path} />
    </div>
  );
}
