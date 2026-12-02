"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as Popover from "@radix-ui/react-popover";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  X,
  ZoomIn,
  ZoomOut,
  Plus,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { publicPath } from "@/lib/hosting";
import {
  useId,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import { type Lang, url, image } from "@/lib/content";
import { tr } from "@/lib/i18n";

export function Btn({
  href,
  lang,
  children,
  variant = "dark",
  className = "",
}: {
  href: string;
  lang: Lang;
  children: ReactNode;
  variant?: "dark" | "light" | "outline";
  className?: string;
}) {
  return (
    <Link
      className={"btn btn-" + variant + " " + className}
      href={
        href.startsWith("/") && !href.includes("?") ? url(href, lang) : href
      }
    >
      {children}
    </Link>
  );
}

export function Photo({
  src,
  alt,
  className = "",
  priority = false,
  sizes = "(max-width: 680px) 95vw, (max-width: 1000px) 50vw, 36vw",
  position,
  loading,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  position?: string;
  loading?: "eager" | "lazy";
}) {
  return (
    <Image
      src={publicPath(src || image("detail-lace"))}
      alt={alt}
      fill
      preload={priority}
      loading={priority ? undefined : loading}
      sizes={sizes}
      className={"photo " + className}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="kicker">{children}</p>;
}
export function Heading({
  label,
  title,
  description,
}: {
  label?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      {label && <Kicker>{label}</Kicker>}
      <h2>{title}</h2>
      {description && <p className="muted">{description}</p>}
    </div>
  );
}
export function PageHero({
  lang,
  title,
  description,
  src,
  alt,
  parent,
}: {
  lang: Lang;
  title: string;
  description?: string;
  src?: string;
  alt?: string;
  parent?: { path: string; label: string };
}) {
  return (
    <section className={"page-hero " + (src ? "page-hero-photo" : "")}>
      {src && <Photo src={src} alt={alt || title} priority sizes="100vw" />}
      <div className="wrap page-hero-content">
        <nav
          aria-label={lang === "ms" ? "Jejak navigasi" : "Breadcrumb"}
          className="breadcrumbs"
        >
          <Link href={url("/", lang)}>{tr("Home", lang)}</Link>
          <span>/</span>
          {parent && (
            <>
              <Link href={url(parent.path, lang)}>{parent.label}</Link>
              <span>/</span>
            </>
          )}
          <span aria-current="page">{title}</span>
        </nav>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </section>
  );
}

export function Modal({
  open,
  onOpenChange,
  title,
  children,
  lang,
  className = "",
  onKeyDown,
}: {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  title: string;
  children: ReactNode;
  lang: Lang;
  className?: string;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content
          onKeyDown={onKeyDown}
          aria-describedby={undefined}
          className={"modal " + className}
        >
          <Dialog.Title className="modal-title">{title}</Dialog.Title>
          <Dialog.Close
            className="icon icon-close"
            aria-label={tr("Close", lang)}
          >
            <X size={22} />
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export type Option = {
  value: string;
  label: string;
  swatch?: string;
  thumb?: string;
};
export const optionsFor = (options: string[], lang: Lang): Option[] =>
  options.map((value) => ({ value, label: tr(value, lang) }));
export const colourOptions = (options: string[], lang: Lang): Option[] =>
  optionsFor(options, lang).map((o) => ({
    ...o,
    swatch: (
      {
        Ivory: "#efe3cc",
        "Off-white": "#f8f5ee",
        Champagne: "#ccad86",
        Pearl: "#ddd1c7",
      } as Record<string, string>
    )[o.value],
  }));
export const styleOptions = (options: string[], lang: Lang): Option[] =>
  optionsFor(options, lang).map((o, i) => ({
    ...o,
    thumb: image(
      ["gowns", "nikah", "sanding", "traditional", "groom", "accessories"][
        i % 6
      ],
    ),
  }));

type SelectBase = {
  label: string;
  options: Option[];
  placeholder?: string;
  lang: Lang;
  invalid?: boolean;
  disabled?: boolean;
  searchable?: boolean;
};
function Picker({
  label,
  options,
  placeholder,
  values,
  onSelect,
  lang,
  searchable = false,
  multiple = false,
  clock = false,
  invalid,
  disabled,
}: SelectBase & {
  values: string[];
  onSelect: (value: string) => void;
  multiple?: boolean;
  clock?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const listId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = options.filter((o) =>
    o.label.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const summaries = values
    .map(
      (value) =>
        options.find((option) => option.value === value)?.label || value,
    )
    .filter(Boolean);
  function handleOpen(value: boolean) {
    setOpen(value);
    if (!value) setSearch("");
  }
  function move(event: KeyboardEvent<HTMLElement>, index: number) {
    const key = event.key;
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return;
    if (key === "ArrowUp" && index === 0 && searchable) {
      event.preventDefault();
      searchRef.current?.focus();
      return;
    }
    if (!shown.length) return;
    event.preventDefault();
    items.current[
      key === "Home"
        ? 0
        : key === "End"
          ? shown.length - 1
          : key === "ArrowDown"
            ? (index + 1) % shown.length
            : index < 0
              ? shown.length - 1
              : (index - 1 + shown.length) % shown.length
    ]?.focus();
  }
  return (
    <div className={clock ? "select-field temporal-field" : "select-field"}>
      <label id={listId + "-label"}>{label}</label>
      <Popover.Root open={open} onOpenChange={handleOpen}>
        <Popover.Trigger
          className={
            clock ? "select-trigger temporal-trigger" : "select-trigger"
          }
          data-value-present={clock ? Boolean(values.length) : undefined}
          disabled={disabled}
          aria-labelledby={listId + "-label " + listId + "-value"}
          aria-invalid={invalid}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              handleOpen(true);
            }
          }}
        >
          <span id={listId + "-value"}>
            {summaries.join(", ") ||
              placeholder ||
              tr("Select an option", lang)}
          </span>
          {clock ? (
            <span className="temporal-icon">
              <Clock3 size={17} aria-hidden="true" />
            </span>
          ) : (
            <ChevronDown size={17} aria-hidden />
          )}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className={
              clock ? "select-pop temporal-pop time-slot-pop" : "select-pop"
            }
            aria-label={clock ? label : undefined}
            align="start"
            sideOffset={6}
            collisionPadding={12}
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              if (searchable) searchRef.current?.focus();
              else
                (
                  items.current[
                    shown.findIndex((o) => values.includes(o.value))
                  ] || items.current[0]
                )?.focus();
            }}
          >
            {searchable && (
              <input
                ref={searchRef}
                className="select-search"
                aria-label={tr("Search options", lang)}
                placeholder={tr("Search options", lang)}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") move(e, -1);
                }}
              />
            )}
            <div
              role="listbox"
              aria-labelledby={listId + "-label"}
              aria-multiselectable={multiple || undefined}
              className="select-list"
            >
              {shown.map((o, i) => (
                <button
                  type="button"
                  ref={(el) => {
                    items.current[i] = el;
                  }}
                  role="option"
                  aria-selected={values.includes(o.value)}
                  key={o.value}
                  className="select-option"
                  onKeyDown={(e) => move(e, i)}
                  onClick={() => {
                    onSelect(o.value);
                    if (!multiple) handleOpen(false);
                  }}
                >
                  {o.swatch && (
                    <span className="swatch" style={{ background: o.swatch }} />
                  )}
                  {o.thumb && (
                    <span className="select-thumb">
                      <Photo src={o.thumb} alt="" sizes="24px" />
                    </span>
                  )}
                  <span>{o.label}</span>
                  {values.includes(o.value) && (
                    <Check size={16} className="select-check" />
                  )}
                </button>
              ))}
              {shown.length === 0 && (
                <p className="select-empty">{tr("No matches", lang)}</p>
              )}
            </div>
            {multiple && (
              <button
                type="button"
                className="text-link picker-finish"
                onClick={() => handleOpen(false)}
              >
                {tr("Confirm", lang)}
              </button>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
export function CustomSelect({
  value,
  onChange,
  ...props
}: SelectBase & { value: string; onChange: (value: string) => void }) {
  return (
    <Picker {...props} values={value ? [value] : []} onSelect={onChange} />
  );
}
export function CustomMultiSelect({
  value,
  onChange,
  ...props
}: SelectBase & { value: string[]; onChange: (value: string[]) => void }) {
  return (
    <Picker
      {...props}
      multiple
      values={value}
      onSelect={(item) =>
        onChange(
          value.includes(item)
            ? value.filter((x) => x !== item)
            : [...value, item],
        )
      }
    />
  );
}
export function SearchableSelect(props: Parameters<typeof CustomSelect>[0]) {
  return <CustomSelect {...props} searchable />;
}
export const CustomCombobox = SearchableSelect;
export const GownStyleSelector = SearchableSelect;
export const GownColourSelector = CustomSelect;
export const GownSizeSelector = CustomSelect;
export const CollectionSelector = SearchableSelect;
export const PackageSelector = CustomSelect;
export const EventTypeSelector = CustomSelect;
export function AppointmentTimePicker({
  value,
  onChange,
  ...props
}: Parameters<typeof CustomSelect>[0]) {
  return (
    <Picker
      {...props}
      clock
      values={value ? [value] : []}
      onSelect={onChange}
    />
  );
}
export const CountrySelector = SearchableSelect;
export const LanguageSelector = CustomSelect;

export function MediaGallery({
  images,
  lang,
  product = false,
}: {
  images: { src: string; alt: string }[];
  lang: Lang;
  product?: boolean;
}) {
  const [active, setActive] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const [featured, setFeatured] = useState(0);
  if (!images.length) return null;
  const chosen = images[featured] || images[0];
  const shift = (step: number) => {
    setZoom(false);
    setActive((i) =>
      i === null ? null : (i + step + images.length) % images.length,
    );
  };
  return (
    <>
      {product ? (
        <div className="product-gallery">
          <button
            className="product-main media-button"
            type="button"
            onClick={() => setActive(featured)}
            aria-label={tr("Open image", lang) + " " + chosen.alt}
          >
            <Photo src={chosen.src} alt={chosen.alt} priority />
            <span className="media-icon">
              <ZoomIn size={20} />
            </span>
          </button>
          <div className="thumb-row">
            {images.map((item, i) => (
              <button
                key={i}
                className="thumb media-button"
                aria-pressed={i === featured}
                aria-label={item.alt}
                onClick={() => setFeatured(i)}
              >
                <Photo src={item.src} alt="" sizes="90px" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="gallery-grid">
          {images.map((item, i) => (
            <button
              className="media-button gallery-cell"
              key={i}
              onClick={() => setActive(i)}
              aria-label={tr("Open image", lang) + " " + item.alt}
            >
              <Photo src={item.src} alt={item.alt} />
              <span className="media-icon">
                <Plus size={19} />
              </span>
            </button>
          ))}
        </div>
      )}
      <Modal
        title={
          active !== null
            ? images[active]?.alt || tr("Open image", lang)
            : tr("Open image", lang)
        }
        lang={lang}
        open={active !== null}
        onOpenChange={(open) => {
          if (!open) {
            setActive(null);
            setZoom(false);
          }
        }}
        className="lightbox"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") shift(-1);
          if (e.key === "ArrowRight") shift(1);
        }}
      >
        {active !== null && images[active] && (
          <div className="lightbox-body">
            <div className={"lightbox-viewport " + (zoom ? "is-zoomed" : "")}>
              <Photo
                src={images[active].src}
                alt={images[active].alt}
                sizes="90vw"
                loading="eager"
              />
            </div>
            <div className="lightbox-tools">
              {images.length > 1 && (
                <button
                  className="icon"
                  aria-label={tr("Previous", lang)}
                  onClick={() => shift(-1)}
                >
                  <ChevronLeft />
                </button>
              )}
              <span aria-live="polite">
                {active + 1} / {images.length}
              </span>
              <button
                className="icon"
                aria-label={tr(zoom ? "Zoom out" : "Zoom in", lang)}
                onClick={() => setZoom(!zoom)}
              >
                {zoom ? <ZoomOut /> : <ZoomIn />}
              </button>
              {images.length > 1 && (
                <button
                  className="icon"
                  aria-label={tr("Next", lang)}
                  onClick={() => shift(1)}
                >
                  <ChevronRight />
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
