"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ArrowRight, SlidersHorizontal } from "lucide-react";
import {
  type CatalogueItem,
  type Lang,
  collections as baseCollections,
  b,
  local,
  url,
  eventOptions,
  colours,
  sizes,
  styles,
  sleeves,
  services,
} from "@/lib/content";
import { tr } from "@/lib/i18n";
import { useStore, toggleSaved } from "@/lib/store";
import { recordUrl } from "@/lib/links";
import {
  Btn,
  Heading,
  Kicker,
  Photo,
  CustomSelect,
  CollectionSelector,
  MediaGallery,
  PageHero,
  colourOptions,
  optionsFor,
  styleOptions,
} from "./ui";
import { WhatsAppButton } from "./enquiry";

export function SaveButton({
  lang,
  id,
  field = "saved",
  withText = false,
}: {
  lang: Lang;
  id: string;
  field?: "saved" | "savedCollections";
  withText?: boolean;
}) {
  const active = useStore()[field].includes(id);
  const label = tr(
    field === "saved"
      ? active
        ? "Remove gown"
        : "Save gown"
      : active
        ? "Remove collection"
        : "Save collection",
    lang,
  );
  return (
    <button
      type="button"
      className={withText ? "btn btn-outline save-text" : "save-button icon"}
      aria-label={label}
      aria-pressed={active}
      onClick={() => toggleSaved(field, id)}
    >
      <Heart
        size={19}
        fill={active ? "currentColor" : "none"}
        strokeWidth={1.6}
      />
      {withText && label}
    </button>
  );
}
export function CollectionCards({
  items,
  lang,
}: {
  items: typeof baseCollections;
  lang: Lang;
}) {
  return (
    <div className="collection-grid">
      {items.map((item) => (
        <Link
          key={item.id}
          className="collection-card"
          href={recordUrl("collections", item.id, lang)}
        >
          <div className="collection-img">
            <Photo src={item.image} alt={local(item.name, lang)} />
          </div>
          <div className="collection-caption">
            <h3>{local(item.name, lang)}</h3>
            <ArrowRight aria-hidden size={21} strokeWidth={1.4} />
          </div>
          <p>{local(item.text, lang)}</p>
          <span className="collection-link">
            {tr("Explore Collection", lang)}
          </span>
        </Link>
      ))}
    </div>
  );
}
export function GownCards({
  items,
  lang,
}: {
  items: CatalogueItem[];
  lang: Lang;
}) {
  const { collections } = useStore();
  return (
    <div className="product-grid">
      {items.map((item) => {
        const collection = collections.find((c) => c.id === item.collection);
        return (
          <article className="product-card" key={item.id}>
            <div className="product-image">
              <Link
                href={recordUrl("gowns", item.id, lang)}
                className="product-image-link"
                aria-label={tr("View Design", lang) + " · " + item.name}
              >
                <Photo
                  src={item.gallery[0]}
                  alt={item.name + " · " + tr(item.colour, lang)}
                />
              </Link>
              <SaveButton lang={lang} id={item.id} />
              {item.sample && (
                <span className="sample-label">{tr("Demo design", lang)}</span>
              )}
            </div>
            <div className="product-meta">
              {collection ? local(collection.name, lang) : item.collection}{" "}
              <span>·</span> {tr(item.colour, lang)}
            </div>
            <h3>
              <Link href={recordUrl("gowns", item.id, lang)}>{item.name}</Link>
            </h3>
            <div className="product-end">
              <span>
                {tr(item.service, lang)}
                {item.availability && !item.sample
                  ? " · " + item.availability
                  : ""}
              </span>
              <Link href={recordUrl("gowns", item.id, lang)}>
                {tr("View Design", lang)}
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
const filterConfig = [
  ["event", "Event", eventOptions],
  ["colour", "Colour", colours],
  ["size", "Size", sizes],
  ["silhouette", "Silhouette", styles],
  ["sleeve", "Sleeve", sleeves],
  ["service", "Service", services],
] as const;
export function Catalogue({
  lang,
  collection = "",
  service = "",
  title,
}: {
  lang: Lang;
  collection?: string;
  service?: string;
  title?: string;
}) {
  const store = useStore();
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [show, setShow] = useState(false);
  const active = Object.values(selected).filter(Boolean).length;
  const items = store.gowns.filter(
    (g) =>
      (!collection ||
        g.collection === collection ||
        (collection === "accessories" && g.collection === "crowns")) &&
      (!service || g.service === service) &&
      Object.entries(selected).every(
        ([key, val]) =>
          !val ||
          (key === "size"
            ? g.sizes.includes(val)
            : g[key as keyof CatalogueItem] === val),
      ),
  );
  const total = Math.ceil(items.length / 12);
  const visible = items.slice((page - 1) * 12, page * 12);
  function select(key: string, value: string) {
    setSelected((s) => ({ ...s, [key]: value }));
    setPage(1);
  }
  const common = { lang, placeholder: tr("All", lang) };
  return (
    <section className="section wrap">
      {title && <Heading title={title} />}
      <div className="catalogue-toolbar" id="catalogue-results">
        <span aria-live="polite">
          {items.length} {lang === "ms" ? "rekaan" : "designs"}
        </span>
        <button
          type="button"
          className="filter-toggle"
          onClick={() => setShow(!show)}
          aria-expanded={show}
          aria-controls="gown-filters"
        >
          <SlidersHorizontal size={17} />{" "}
          {lang === "ms" ? "Penapis" : "Filters"}{" "}
          {active > 0 && "(" + active + ")"}
        </button>
        {active > 0 && (
          <button
            className="text-link"
            onClick={() => {
              setSelected({});
              setPage(1);
            }}
          >
            {tr("Clear filters", lang)}
          </button>
        )}
      </div>
      <div
        className={"filter-grid " + (show ? "filter-open" : "")}
        id="gown-filters"
      >
        {!collection && (
          <CollectionSelector
            {...common}
            label={tr("Collection", lang)}
            options={[
              { value: "", label: tr("All", lang) },
              ...store.collections.map((c) => ({
                value: c.id,
                label: local(c.name, lang),
              })),
            ]}
            value={selected.collection || ""}
            onChange={(v) => select("collection", v)}
          />
        )}
        {filterConfig
          .filter((config) => !service || config[0] !== "service")
          .map(([key, label, values]) => {
            const options = Array.from(
              new Set([
                ...values,
                ...store.gowns.flatMap((g) =>
                  key === "size" ? g.sizes : [g[key]],
                ),
              ]),
            );
            return (
              <CustomSelect
                key={key}
                {...common}
                label={tr(label, lang)}
                options={[
                  { value: "", label: tr("All", lang) },
                  ...(key === "colour"
                    ? colourOptions(options, lang)
                    : key === "silhouette"
                      ? styleOptions(options, lang)
                      : optionsFor(options, lang)),
                ]}
                value={selected[key] || ""}
                onChange={(v) => select(key, v)}
              />
            );
          })}
      </div>
      <p className="small-note">
        {lang === "ms"
          ? "Rekaan bertanda demo ialah ilustrasi gaya. Tanya butik tentang stok semasa."
          : "Designs marked demo illustrate styling concepts. Ask the boutique about current stock."}
      </p>
      {visible.length > 0 ? (
        <GownCards items={visible} lang={lang} />
      ) : (
        <p className="empty">
          {lang === "ms"
            ? "Tiada rekaan sepadan dengan pilihan anda."
            : "No designs match your filters."}{" "}
          <Link className="text-link" href={url("/contact", lang)}>
            {tr("Enquire for Details", lang)}
          </Link>
        </p>
      )}
      {total > 1 && (
        <nav
          className="pagination"
          aria-label={lang === "ms" ? "Halaman katalog" : "Catalogue pages"}
        >
          {Array.from({ length: total }, (_, i) => (
            <button
              type="button"
              key={i}
              aria-current={page === i + 1 ? "page" : undefined}
              onClick={() => {
                setPage(i + 1);
                document
                  .getElementById("catalogue-results")
                  ?.scrollIntoView({ block: "start" });
              }}
            >
              {i + 1}
            </button>
          ))}
        </nav>
      )}
    </section>
  );
}
export function CollectionDetail({ id, lang }: { id: string; lang: Lang }) {
  const s = useStore();
  const c = s.collections.find((c) => c.id === id);
  if (!c) return <Removed lang={lang} type="/collections" />;
  return (
    <>
      <PageHero
        lang={lang}
        title={local(c.name, lang)}
        description={local(c.text, lang)}
        src={c.image}
        parent={{ path: "/collections", label: tr("Collections", lang) }}
      />
      <div className="wrap collection-actions">
        <SaveButton field="savedCollections" lang={lang} id={id} withText />
        <Btn
          href={
            url("/book-appointment", lang) +
            "?collection=" +
            encodeURIComponent(id)
          }
          lang={lang}
          variant="outline"
        >
          {tr("Book Fitting", lang)}
        </Btn>
      </div>
      <Catalogue lang={lang} collection={id} />
      <section className="section wrap">
        <Heading title={tr("Related collections", lang)} />
        <CollectionCards
          lang={lang}
          items={s.collections.filter((c) => c.id !== id).slice(0, 3)}
        />
      </section>
      <div className="center section-soft section">
        <Btn lang={lang} href="/book-appointment">
          {tr("Book Appointment", lang)}
        </Btn>
      </div>
    </>
  );
}
export function Removed({ lang, type }: { lang: Lang; type: string }) {
  return (
    <div className="section wrap">
      <h1>
        {lang === "ms"
          ? "Rekod tidak ditemui"
          : "This record could not be found"}
      </h1>
      <Btn href={type} lang={lang}>
        {tr("Back", lang)}
      </Btn>
    </div>
  );
}
export function GownDetail({ id, lang }: { id: string; lang: Lang }) {
  const s = useStore();
  const gown = s.gowns.find((g) => g.id === id);
  if (!gown) return <Removed lang={lang} type="/gowns" />;
  const collection = s.collections.find((c) => c.id === gown.collection);
  const related = [
    ...s.gowns.filter((g) => g.id !== id && g.collection === gown.collection),
    ...s.gowns.filter((g) => g.id !== id && g.collection !== gown.collection),
  ].slice(0, 4);
  const specs = [
    ["Colour", gown.colour],
    ["Silhouette", gown.silhouette],
    ["Sleeve", gown.sleeve],
    ["Neckline", gown.neckline],
    ["Fabric", gown.fabric],
    ["Embellishment", gown.embellishment],
    [gown.sample ? "Illustrative sizes" : "Size", gown.sizes.join(", ")],
    ["Availability", gown.sample ? "" : gown.availability],
  ];
  return (
    <>
      <div className="wrap product-detail">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href={url("/", lang)}>{tr("Home", lang)}</Link>
          <span>/</span>
          <Link href={url("/gowns", lang)}>
            {lang === "ms" ? "Katalog Busana" : "Gown Catalogue"}
          </Link>
          <span>/</span>
          <span>{gown.name}</span>
        </nav>
        <MediaGallery
          key={id}
          product
          images={gown.gallery.map((src, i) => ({
            src,
            alt:
              gown.name +
              " · " +
              (i === 0
                ? local(b("full look", "gaya penuh"), lang)
                : local(b("styling detail", "perincian gaya"), lang)),
          }))}
          lang={lang}
        />
        <div className="product-summary">
          <Kicker>
            {gown.ref} {gown.sample ? "· " + tr("Demo design", lang) : ""}
          </Kicker>
          <h1>{gown.name}</h1>
          <p className="product-subtitle">
            {collection && (
              <Link href={recordUrl("collections", collection.id, lang)}>
                {local(collection.name, lang)}
              </Link>
            )}{" "}
            · {tr(gown.service, lang)}
          </p>
          <p>{local(gown.description, lang)}</p>
          {gown.sample && gown.sizes.length > 0 && (
            <p className="small-note">
              {lang === "ms"
                ? "Pilihan saiz contoh untuk demo. Tanya butik tentang saiz sebenar."
                : "Sample sizes for the demo. Ask the boutique about actual sizes."}
            </p>
          )}
          <dl className="specs">
            {specs.map(([label, value]) => (
              <div key={label}>
                <dt>{tr(label, lang)}</dt>
                <dd>
                  {value ? tr(value, lang) : tr("Enquire for Details", lang)}
                </dd>
              </div>
            ))}
          </dl>
          <div className="actions">
            <Btn
              href={
                url("/book-appointment", lang) +
                "?gown=" +
                encodeURIComponent(gown.name) +
                "&collection=" +
                encodeURIComponent(gown.collection)
              }
              lang={lang}
            >
              {tr("Book Fitting", lang)}
            </Btn>
            <SaveButton id={id} lang={lang} withText />
          </div>
          <WhatsAppButton
            lang={lang}
            details={{
              collection: collection ? local(collection.name, lang) : "",
              gown: gown.name,
              event: tr(gown.event, lang),
            }}
          />
        </div>
      </div>
      {related.length > 0 && (
        <section className="section wrap">
          <Heading title={tr("Related designs", lang)} />
          <GownCards items={related} lang={lang} />
        </section>
      )}
    </>
  );
}
