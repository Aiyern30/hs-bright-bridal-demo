"use client";

import Link from "next/link";
import { AppointmentDatePicker } from "./date-time";
import { useState, type ReactNode, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CircleHelp,
  LayoutGrid,
  Plus,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";
import { admin, account } from "@/lib/routes";
import {
  b,
  eventOptions,
  colours,
  services,
  sizes,
  styles,
  sleeves,
  image,
  local,
  url,
  type Lang,
} from "@/lib/content";
import {
  appointmentDateAllowed,
  dateLabel,
  initial,
  updateStore,
  useStore,
  type Appointment,
  type Enquiry,
} from "@/lib/store";
import { tr } from "@/lib/i18n";
import {
  AppointmentTimePicker,
  Btn,
  CountrySelector,
  CustomMultiSelect,
  CustomSelect,
  Modal,
  PageHero,
  Photo,
  optionsFor,
  type Option,
} from "./ui";
import { CollectionCards, GownCards } from "./catalogue";

export function Workspace({
  type,
  slug,
  lang,
}: {
  type: "account" | "admin";
  slug: string;
  lang: Lang;
}) {
  const tabs = type === "admin" ? admin : account;
  const title = tabs.find(([id]) => id === slug);
  const root = type === "admin" ? "/admin" : "/account";
  if (!title) return null;
  return (
    <>
      <PageHero
        title={
          type === "admin"
            ? lang === "ms"
              ? "Pentadbiran Demo"
              : "Bridal Demo Admin"
            : lang === "ms"
              ? "Ruang Pengantin Anda"
              : "Your Bridal Space"
        }
        lang={lang}
        description={
          type === "admin"
            ? lang === "ms"
              ? "Data demo disimpan dalam pelayar. Ruang ini tiada pengesahan log masuk."
              : "Browser-local demo dashboard. This area has no sign-in or access controls."
            : lang === "ms"
              ? "Lihat pilihan, pertanyaan dan janji temu yang disimpan dalam pelayar ini."
              : "Find the designs, enquiries and appointment requests saved in this browser."
        }
      />
      <div className="wrap section workspace">
        <nav
          className="workspace-nav"
          aria-label={type === "admin" ? "Admin" : "Account"}
        >
          {tabs.map(([id, en, ms]) => (
            <Link
              key={id}
              href={url(root + (id ? "/" + id : ""), lang)}
              aria-current={slug === id ? "page" : undefined}
            >
              {lang === "ms" ? ms : en}
            </Link>
          ))}
          {type === "admin" && (
            <Link href={url("/staff/login", lang)}>
              {lang === "ms" ? "Ruang kakitangan" : "Staff workspace"}
            </Link>
          )}
        </nav>
        <section className="workspace-content">
          <h2>{lang === "ms" ? title[2] : title[1]}</h2>
          {type === "admin" ? (
            <AdminContent slug={slug} lang={lang} />
          ) : (
            <AccountContent slug={slug} lang={lang} />
          )}
        </section>
      </div>
    </>
  );
}
function Empty({ lang, children }: { lang: Lang; children?: ReactNode }) {
  return (
    <div className="empty">
      <CircleHelp size={21} />
      <p>{lang === "ms" ? "Belum ada rekod." : "No records yet."}</p>
      {children}
    </div>
  );
}
function Pill({ value, lang }: { value: string; lang: Lang }) {
  return (
    <span className="status-pill" data-status={value}>
      {tr(value, lang)}
    </span>
  );
}
function Summary({ lang, adminView }: { lang: Lang; adminView: boolean }) {
  const s = useStore();
  const metrics = adminView
    ? ([
        [
          b("New enquiries", "Pertanyaan baharu"),
          s.enquiries.filter((e) => e.status === "New").length,
          "/admin/enquiries",
        ],
        [
          b("Pending confirmations", "Menunggu pengesahan"),
          s.appointments.filter((e) => e.status === "Pending").length,
          "/admin/appointments",
        ],
        [
          b("Upcoming appointments", "Janji temu akan datang"),
          s.appointments.filter(
            (e) =>
              appointmentDateAllowed(e.date, s) &&
              ["Confirmed", "Rescheduled"].includes(e.status),
          ).length,
          "/admin/appointments",
        ],
      ] as const)
    : ([
        [
          b("Saved gowns", "Busana disimpan"),
          s.saved.length,
          "/account/saved-gowns",
        ],
        [
          b("Appointments", "Janji temu"),
          s.appointments.length,
          "/account/appointments",
        ],
        [
          b("Enquiries", "Pertanyaan"),
          s.enquiries.length,
          "/account/enquiries",
        ],
      ] as const);
  const popular = s.collections
    .map((c) => ({
      name: local(c.name, lang),
      count:
        s.appointments.filter(
          (a) => a.collection === c.id && a.status !== "Cancelled",
        ).length +
        s.gowns.filter((g) => g.collection === c.id && s.saved.includes(g.id))
          .length +
        (s.savedCollections.includes(c.id) ? 1 : 0),
    }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);
  const activity = [
    ...s.appointments.map((a) => ({ ...a, label: tr(a.type, lang) })),
    ...s.enquiries.map((e) => ({ ...e, label: tr("General enquiry", lang) })),
  ]
    .sort((a, b) => b.created.localeCompare(a.created))
    .slice(0, 5);
  return (
    <>
      {!adminView && s.profile.name && (
        <p>
          {lang === "ms" ? "Selamat datang," : "Welcome,"} {s.profile.name}.
        </p>
      )}
      <div className="metric-grid">
        {metrics.map(([label, n, href]) => (
          <Link href={url(href, lang)} key={label[0]} className="metric">
            <strong>{n}</strong>
            <span>{local(b(label[0], label[1]), lang)}</span>
          </Link>
        ))}
      </div>
      {adminView ? (
        <div className="overview-grid">
          <div>
            <h3>{lang === "ms" ? "Koleksi popular" : "Popular collections"}</h3>
            {popular.length ? (
              <ol>
                {popular.slice(0, 5).map((c) => (
                  <li key={c.name}>
                    {c.name} · {c.count}
                  </li>
                ))}
              </ol>
            ) : (
              <Empty lang={lang} />
            )}
          </div>
          <div>
            <h3>{lang === "ms" ? "Aktiviti terkini" : "Recent activity"}</h3>
            {activity.length ? (
              <ul>
                {activity.map((a) => (
                  <li key={a.id}>
                    <strong>{a.id}</strong> · {a.label}{" "}
                    <Pill value={a.status} lang={lang} />
                  </li>
                ))}
              </ul>
            ) : (
              <Empty lang={lang} />
            )}
          </div>
        </div>
      ) : (
        <div className="actions">
          <Btn href="/account/profile" lang={lang} variant="outline">
            {tr("Profile", lang)}
          </Btn>
          <Btn href="/book-appointment" lang={lang}>
            {tr("Book Appointment", lang)}
          </Btn>
        </div>
      )}
    </>
  );
}
function AccountContent({ slug, lang }: { slug: string; lang: Lang }) {
  const s = useStore();
  if (slug === "appointments") return <AppointmentList lang={lang} />;
  if (slug === "enquiries") return <EnquiryList lang={lang} />;
  if (slug === "saved-gowns") {
    const items = s.gowns.filter((g) => s.saved.includes(g.id));
    const collections = s.collections.filter((c) =>
      s.savedCollections.includes(c.id),
    );
    return (
      <>
        {items.length ? (
          <GownCards items={items} lang={lang} />
        ) : (
          <Empty lang={lang}>
            <Btn href="/gowns" lang={lang} variant="outline">
              {tr("View All Designs", lang)}
            </Btn>
          </Empty>
        )}
        <h3 className="workspace-subtitle">{tr("Saved collections", lang)}</h3>
        {collections.length ? (
          <CollectionCards items={collections} lang={lang} />
        ) : (
          <Empty lang={lang}>
            <Btn href="/collections" lang={lang} variant="outline">
              {tr("Explore Collections", lang)}
            </Btn>
          </Empty>
        )}
      </>
    );
  }
  if (slug === "profile") return <ProfileForm lang={lang} />;
  return <Summary lang={lang} adminView={false} />;
}
function ProfileForm({ lang }: { lang: Lang }) {
  const s = useStore();
  const [selectedCountry, setCountry] = useState<string>();
  const country = selectedCountry ?? s.profile.country;
  const [notice, setNotice] = useState("");
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    try {
      updateStore((s) => ({
        ...s,
        profile: {
          name: String(data.get("name")).trim(),
          email: String(data.get("email")).trim(),
          phone: String(data.get("phone")).trim(),
          country,
        },
      }));
      setNotice(lang === "ms" ? "Profil disimpan." : "Profile saved.");
    } catch {
      setNotice(
        lang === "ms"
          ? "Profil tidak dapat disimpan."
          : "Profile could not be saved.",
      );
    }
  }
  return (
    <form onSubmit={save} className="form-grid">
      {(["name", "email", "phone"] as const).map((field, i) => (
        <label key={field + s.profile[field]} className="form-field">
          {tr(["Full name", "Email", "Phone"][i], lang)}
          <input
            defaultValue={s.profile[field]}
            name={field}
            type={
              field === "email" ? "email" : field === "phone" ? "tel" : "text"
            }
          />
        </label>
      ))}
      <CountrySelector
        lang={lang}
        label={tr("Country", lang)}
        options={optionsFor(
          ["Malaysia", "Singapore", "Brunei", "Indonesia", "Thailand", "Other"],
          lang,
        )}
        value={country}
        onChange={setCountry}
      />
      <div className="actions">
        <button type="submit" className="btn btn-dark">
          {tr("Save", lang)}
        </button>
        <p role="status">{notice}</p>
      </div>
    </form>
  );
}
function AppointmentList({
  lang,
  editable = false,
}: {
  lang: Lang;
  editable?: boolean;
}) {
  const s = useStore();
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [action, setAction] = useState<Appointment["status"]>("Confirmed");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notice, setNotice] = useState("");
  function commit() {
    if (!editing) return;
    if (
      action === "Rescheduled" &&
      (!appointmentDateAllowed(date, s) ||
        Boolean(editing.weddingDate && date > editing.weddingDate) ||
        !s.windows.includes(time))
    ) {
      setNotice(
        lang === "ms"
          ? "Pilih tarikh dan masa yang sah."
          : "Choose an available date and time.",
      );
      return;
    }
    try {
      updateStore((s) => ({
        ...s,
        appointments: s.appointments.map((a) =>
          a.id === editing.id
            ? {
                ...a,
                status: action,
                ...(action === "Rescheduled" ? { date, time } : {}),
              }
            : a,
        ),
      }));
      setEditing(null);
      setNotice(
        lang === "ms" ? "Janji temu dikemas kini." : "Appointment updated.",
      );
    } catch {
      setNotice(
        lang === "ms"
          ? "Perubahan tidak dapat disimpan."
          : "Changes could not be saved.",
      );
    }
  }
  if (!s.appointments.length)
    return (
      <Empty lang={lang}>
        {!editable && (
          <Btn href="/book-appointment" lang={lang}>
            {tr("Book Appointment", lang)}
          </Btn>
        )}
      </Empty>
    );
  return (
    <div className="record-list">
      {!editing && notice && <p role="status">{notice}</p>}
      {s.appointments.map((a) => (
        <article className="record" key={a.id}>
          <div className="record-title">
            <div>
              <small>{a.id}</small>
              <h3>{tr(a.type, lang)}</h3>
            </div>
            <Pill value={a.status} lang={lang} />
          </div>
          <p>
            {dateLabel(a.date, lang)} · {tr(a.time, lang)} · {a.event}
          </p>
          <details>
            <summary>
              {lang === "ms" ? "Butiran permohonan" : "Request details"}
            </summary>
            <dl className="review-list">
              {[
                ["Name", a.name],
                ["Email", a.email],
                ["Phone", a.phone],
                ["Wedding date", dateLabel(a.weddingDate, lang)],
                ["Attendees", a.attendees],
                ["Colour", tr(a.colour, lang)],
                ["Silhouette", tr(a.silhouette, lang)],
                ["Size", a.size],
                ["Service", tr(a.service, lang)],
                [
                  "Collection",
                  s.collections.find((c) => c.id === a.collection)?.name[
                    lang === "ms" ? 1 : 0
                  ] || a.collection,
                ],
                ["View Design", a.referenceItem],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k}>
                    <dt>{tr(k || "", lang)}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
            </dl>
          </details>
          {editable && (
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setEditing(a);
                setAction(a.status === "Pending" ? "Confirmed" : a.status);
                setDate(a.date);
                setTime(a.time);
                setNotice("");
              }}
            >
              {tr("Edit", lang)}
            </button>
          )}
        </article>
      ))}
      <Modal
        open={!!editing}
        onOpenChange={(v) => {
          if (!v) setEditing(null);
        }}
        lang={lang}
        title={editing?.id || ""}
      >
        <div className="form-stack">
          <CustomSelect
            lang={lang}
            label={lang === "ms" ? "Status" : "Status"}
            value={action}
            options={optionsFor(
              ["Pending", "Confirmed", "Rescheduled", "Cancelled"],
              lang,
            )}
            onChange={(v) => setAction(v as Appointment["status"])}
          />
          {action === "Rescheduled" && (
            <>
              <AppointmentDatePicker
                lang={lang}
                label={tr("Appointment date", lang)}
                value={date}
                onChange={setDate}
                isAllowed={(day) =>
                  appointmentDateAllowed(day, s) &&
                  (!editing?.weddingDate || day <= editing.weddingDate)
                }
              />
              <AppointmentTimePicker
                lang={lang}
                label={tr("Preferred time", lang)}
                value={time}
                onChange={setTime}
                options={optionsFor(s.windows, lang)}
              />
            </>
          )}
          {notice && (
            <p role="alert" className="field-error">
              {notice}
            </p>
          )}
          <div className="actions">
            <button className="btn btn-dark" onClick={commit}>
              {tr("Save", lang)}
            </button>
            <button
              className="btn btn-outline"
              onClick={() => setEditing(null)}
            >
              {tr("Cancel", lang)}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
function EnquiryList({
  lang,
  editable = false,
}: {
  lang: Lang;
  editable?: boolean;
}) {
  const { enquiries } = useStore();
  const [notice, setNotice] = useState("");
  function change(id: string, status: Enquiry["status"]) {
    try {
      updateStore((s) => ({
        ...s,
        enquiries: s.enquiries.map((e) => (e.id === id ? { ...e, status } : e)),
      }));
      setNotice(
        lang === "ms" ? "Pertanyaan dikemas kini." : "Enquiry updated.",
      );
    } catch {
      setNotice(
        lang === "ms"
          ? "Perubahan tidak dapat disimpan."
          : "Changes could not be saved.",
      );
    }
  }
  if (!enquiries.length)
    return (
      <Empty lang={lang}>
        {!editable && (
          <Btn href="/contact" lang={lang}>
            {tr("General enquiry", lang)}
          </Btn>
        )}
      </Empty>
    );
  return (
    <div className="record-list">
      {notice && <p role="status">{notice}</p>}
      {enquiries.map((e) => (
        <article className="record" key={e.id}>
          <div className="record-title">
            <div>
              <small>{e.id}</small>
              <h3>{e.name}</h3>
            </div>
            <Pill value={e.status} lang={lang} />
          </div>
          <p>
            {e.email}
            {e.phone ? " · " + e.phone : ""}
          </p>
          <p className="multiline">{e.message}</p>
          {editable && (
            <button
              type="button"
              className="text-link"
              onClick={() =>
                change(e.id, e.status === "New" ? "Resolved" : "New")
              }
            >
              {e.status === "New"
                ? lang === "ms"
                  ? "Tandakan selesai"
                  : "Mark resolved"
                : lang === "ms"
                  ? "Buka semula"
                  : "Reopen"}
            </button>
          )}
        </article>
      ))}
    </div>
  );
}

type OptionSource = string[] | "collections";
type Field = [
  key: string,
  label: string,
  type?:
    | "text"
    | "copy"
    | "body"
    | "select"
    | "multi"
    | "image"
    | "images"
    | "lines"
    | "check"
    | "url",
  options?: OptionSource,
];
const collectionFields: Field[] = [
  ["name", "Name", "copy"],
  ["text", "Description", "body"],
  ["image", "Image", "image"],
];
const gownFields: Field[] = [
  ["name", "Name"],
  ["ref", "Reference number"],
  ["collection", "Collection", "select", "collections"],
  ["event", "Event", "select", eventOptions],
  ["colour", "Colour", "select", colours],
  ["silhouette", "Silhouette", "select", styles],
  ["sleeve", "Sleeve", "select", sleeves],
  ["neckline", "Neckline"],
  ["fabric", "Fabric"],
  ["embellishment", "Embellishment"],
  ["sizes", "Size", "multi", sizes],
  ["service", "Service", "select", services],
  ["description", "Description", "body"],
  ["gallery", "Images", "images"],
  ["availability", "Availability"],
  ["sample", "Demo design", "check"],
];
const modules = {
  collections: { key: "collections", fields: collectionFields },
  gowns: { key: "gowns", fields: gownFields },
  accessories: { key: "gowns", fields: gownFields },
  packages: {
    key: "packages",
    fields: [
      ["name", "Name", "copy"],
      ["text", "Description", "body"],
      ["price", "Confirmed price"],
      ["inclusions", "Confirmed inclusions", "lines"],
      ["image", "Image", "image"],
    ] as Field[],
  },
  gallery: {
    key: "gallery",
    fields: [
      ["alt", "Image description", "copy"],
      ["image", "Image", "image"],
    ] as Field[],
  },
  promotions: {
    key: "slides",
    fields: [
      ["label", "Campaign", "copy"],
      ["title", "Headline", "body"],
      ["button", "Button text", "copy"],
      ["href", "Link path"],
      ["image", "Image", "image"],
    ] as Field[],
  },
  customers: {
    key: "customers",
    fields: [
      ["name", "Name"],
      ["email", "Email"],
      ["phone", "Phone"],
      [
        "country",
        "Country",
        "select",
        ["Malaysia", "Singapore", "Brunei", "Indonesia", "Thailand", "Other"],
      ],
    ] as Field[],
  },
} as const;
type Module = keyof typeof modules;
type Item = { id: string; [key: string]: unknown };
const settingsFields: Field[] = [
  ["name", "Name"],
  ["tagline", "Service description", "copy"],
  ["locationLabel", "Location label"],
  ["address", "Address"],
  ["appointmentNotice", "Visit notice", "copy"],
  ["phone", "Phone"],
  ["email", "Email"],
  ["whatsapp", "WhatsApp number"],
  ["map", "Maps URL", "url"],
  ["mapQuery", "Maps search address"],
  ["instagram", "Instagram URL", "url"],
  ["facebook", "Facebook URL", "url"],
  ["tiktok", "TikTok URL", "url"],
];
const reviewFields: Field[] = [
  ["reviewUrl", "Verified Google review link", "url"],
  ["rating", "Verified rating out of 5"],
  ["reviewCount", "Verified review count"],
];
const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const dayNamesMs = [
  "Ahad",
  "Isnin",
  "Selasa",
  "Rabu",
  "Khamis",
  "Jumaat",
  "Sabtu",
];
function safeImage(src: string) {
  return (
    src.startsWith("/images/") ||
    /^https:\/\//.test(src) ||
    /^data:image\/(webp|jpeg|png);base64,/.test(src)
  );
}
function imageData(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (
      !/^image\/(webp|jpeg|png)$/.test(file.type) ||
      file.size > 8 * 1024 * 1024
    ) {
      reject(new Error("Use a JPEG, PNG or WebP up to 8 MB."));
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const picture = new window.Image();
    picture.onload = () => {
      const scale = Math.min(1, 1200 / Math.max(picture.width, picture.height));
      const canvas = document.createElement("canvas");
      canvas.width = picture.width * scale;
      canvas.height = picture.height * scale;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(picture, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL("image/webp", 0.83));
    };
    picture.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Image could not be read."));
    };
    picture.src = objectUrl;
  });
}
function ImageField({
  value,
  multiple,
  label,
  lang,
  onChange,
}: {
  value: string | string[];
  multiple?: boolean;
  label: string;
  lang: Lang;
  onChange: (v: string | string[]) => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const view = Array.isArray(value) ? value : value ? [value] : [];
  return (
    <fieldset className="upload-field">
      <legend>{label}</legend>
      {(multiple ? view : view.slice(0, 1)).map((src, i) => (
        <div className="image-edit-row" key={i}>
          {safeImage(src) && (
            <div className="upload-thumb">
              <Photo src={src} alt="" sizes="56px" />
            </div>
          )}
          <input
            type="text"
            aria-label={label + " " + (i + 1)}
            value={src.startsWith("data:") ? "" : src}
            placeholder={
              src.startsWith("data:")
                ? "Uploaded image"
                : "/images/... or https://..."
            }
            onChange={(e) =>
              onChange(
                multiple
                  ? view.map((old, n) => (n === i ? e.target.value : old))
                  : e.target.value,
              )
            }
          />
          <button
            type="button"
            className="icon"
            aria-label={tr("Delete", lang) + " " + (i + 1)}
            onClick={() =>
              onChange(multiple ? view.filter((_, n) => n !== i) : "")
            }
          >
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      {!multiple && view.length === 0 && (
        <input
          type="text"
          aria-label={label}
          placeholder="/images/... or https://..."
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      <div className="actions">
        <label className="btn btn-outline upload-button">
          <Upload size={16} />
          {busy
            ? lang === "ms"
              ? "Memproses…"
              : "Processing…"
            : tr("Choose an image", lang)}
          <input
            type="file"
            accept="image/webp,image/jpeg,image/png"
            disabled={busy}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              setBusy(true);
              setError("");
              try {
                const src = await imageData(file);
                onChange(multiple ? [...view.filter(Boolean), src] : src);
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : "Image upload failed.",
                );
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
        {multiple && (
          <button
            type="button"
            className="text-link"
            onClick={() => onChange([...view, ""])}
          >
            {lang === "ms" ? "Tambah URL imej" : "Add image URL"}
          </button>
        )}
      </div>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
function EditorFields({
  fields,
  record,
  lang,
  change,
}: {
  fields: Field[];
  record: Item;
  lang: Lang;
  change: (key: string, value: unknown) => void;
}) {
  const s = useStore();
  return (
    <div className="form-stack">
      {fields.map(([key, label, type, source]) => {
        const title = tr(label, lang);
        const raw = record[key];
        const options: Option[] =
          source === "collections"
            ? s.collections.map((c) => ({
                value: c.id,
                label: local(c.name, lang),
              }))
            : optionsFor(source || [], lang);
        if (type === "image" || type === "images")
          return (
            <ImageField
              key={key}
              label={title}
              value={
                (raw as string | string[]) || (type === "images" ? [] : "")
              }
              multiple={type === "images"}
              lang={lang}
              onChange={(v) => change(key, v)}
            />
          );
        if (type === "select")
          return (
            <CustomSelect
              key={key}
              lang={lang}
              label={title}
              value={String(raw || "")}
              options={options}
              onChange={(v) => change(key, v)}
            />
          );
        if (type === "multi")
          return (
            <CustomMultiSelect
              key={key}
              lang={lang}
              label={title}
              value={(raw as string[]) || []}
              options={options}
              onChange={(v) => change(key, v)}
            />
          );
        if (type === "check")
          return (
            <label key={key} className="checkbox">
              <input
                type="checkbox"
                checked={Boolean(raw)}
                onChange={(e) => change(key, e.target.checked)}
              />
              {title}
            </label>
          );
        if (type === "copy" || type === "body" || type === "lines") {
          const values =
            type === "lines"
              ? ((raw as [string, string][]) || []).reduce<[string, string]>(
                  (acc, v, i) => [
                    acc[0] + (i ? "\n" : "") + v[0],
                    acc[1] + (i ? "\n" : "") + v[1],
                  ],
                  ["", ""],
                )
              : (raw as [string, string]) || ["", ""];
          return (
            <fieldset key={key} className="editor-pair">
              <legend>{title}</legend>
              <div className="form-grid">
                {(["English", "Bahasa Malaysia"] as const).map((label, i) => {
                  const adjust = (v: string) => {
                    const next = [...values];
                    next[i] = v;
                    if (type === "lines") {
                      const left = next[0].split("\n");
                      const right = next[1].split("\n");
                      change(
                        key,
                        Array.from(
                          { length: Math.max(left.length, right.length) },
                          (_, n) => [left[n] || "", right[n] || ""],
                        ),
                      );
                    } else change(key, next);
                  };
                  return (
                    <label key={label} className="form-field">
                      {label}
                      {type === "copy" ? (
                        <input
                          value={values[i]}
                          onChange={(e) => adjust(e.target.value)}
                        />
                      ) : (
                        <textarea
                          rows={3}
                          value={values[i]}
                          onChange={(e) => adjust(e.target.value)}
                        />
                      )}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        }
        return (
          <label key={key} className="form-field">
            {title}
            <input
              type={type === "url" ? "url" : key === "email" ? "email" : "text"}
              value={String(raw || "")}
              onChange={(e) => change(key, e.target.value)}
            />
          </label>
        );
      })}
    </div>
  );
}
function itemName(item: Item, lang: Lang) {
  const value = item.name || item.label || item.alt;
  return Array.isArray(value)
    ? local(b(String(value[0] || ""), String(value[1] || "")), lang)
    : String(value || item.id);
}
function Editor({ slug, lang }: { slug: Module; lang: Lang }) {
  const s = useStore();
  const config = modules[slug];
  const all = s[config.key] as unknown as Item[];
  const isAccessory = (item: Item) =>
    ["accessories", "crowns"].includes(String(item.collection));
  const records =
    slug === "accessories"
      ? all.filter(isAccessory)
      : slug === "gowns"
        ? all.filter((a) => !isAccessory(a))
        : all;
  const [edit, setEdit] = useState<Item | null>(null);
  const [del, setDel] = useState<Item | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const matched = records.filter((item) =>
    [itemName(item, lang), String(item.ref || ""), String(item.email || "")]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  function begin(item?: Item) {
    setError("");
    setEdit(
      item
        ? { ...item }
        : {
            id: "",
            ...(config.key === "gowns"
              ? {
                  sample: true,
                  collection: slug === "accessories" ? "accessories" : "nikah",
                  service: "Rental",
                  gallery: [],
                  sizes: [],
                }
              : {}),
            ...(slug === "promotions" ? { href: "/collections" } : {}),
          },
    );
  }

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!edit) return;
    const name = itemName(edit, "en").trim();
    const id =
      edit.id ||
      name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      "record-" + crypto.randomUUID();
    if (!name) {
      setError(
        lang === "ms"
          ? "Nama bahasa Inggeris diperlukan."
          : "An English name is required.",
      );
      return;
    }
    if (!edit.id && all.some((a) => a.id === id)) {
      setError(
        lang === "ms"
          ? "Nama ini sudah digunakan."
          : "This name is already in use.",
      );
      return;
    }
    const validPaths = [
      "/",
      "/collections",
      "/collections/nikah",
      "/collections/sanding",
      "/bridal-rental",
      "/made-to-measure",
      "/bridal-packages",
      "/book-appointment",
      "/contact",
      "/gowns",
    ];
    if (
      slug === "promotions" &&
      (!validPaths.includes(String(edit.href)) ||
        !Array.isArray(edit.title) ||
        !edit.title[0]?.trim() ||
        !Array.isArray(edit.button) ||
        !edit.button[0]?.trim())
    ) {
      setError(
        "Enter an English headline, button label and a public campaign route.",
      );
      return;
    }
    const images: string[] =
      config.key === "gowns"
        ? ((edit.gallery || []) as string[]).filter(Boolean)
        : edit.image
          ? [String(edit.image)]
          : [];
    if (images.some((src) => !safeImage(src))) {
      setError(
        "Use an uploaded image, a local /images/ path or an HTTPS image URL.",
      );
      return;
    }
    if (
      config.key === "gowns" &&
      (!edit.ref ||
        !edit.collection ||
        !edit.event ||
        !edit.colour ||
        !edit.silhouette ||
        !edit.sleeve ||
        !edit.service)
    ) {
      setError(
        lang === "ms"
          ? "Lengkapkan rujukan, koleksi, majlis, warna, potongan, lengan dan perkhidmatan."
          : "Complete the reference, collection, event, colour, silhouette, sleeve and service.",
      );
      return;
    }
    if (
      config.key === "gowns" &&
      all.some(
        (a) =>
          a.id !== edit.id &&
          String(a.ref).toLowerCase() === String(edit.ref).toLowerCase(),
      )
    ) {
      setError("Use a unique gown reference.");
      return;
    }
    const defaults =
      config.key === "gowns"
        ? {
            description: b("", ""),
            sizes: [],
            fabric: "",
            neckline: "",
            embellishment: "",
            availability: "",
            gallery: images.length ? images : [image("gowns")],
          }
        : {
            ...(slug === "packages"
              ? { price: "", inclusions: [], text: b("", "") }
              : {}),
            ...(slug === "collections" ? { text: b("", "") } : {}),
            ...(slug === "customers" ? {} : { image: image("detail-lace") }),
          };
    const next = {
      ...defaults,
      ...edit,
      id,
      ...(config.key === "gowns"
        ? { gallery: images.length ? images : [image("gowns")] }
        : {}),
    };
    try {
      updateStore((current) => {
        const records = current[config.key] as unknown as Item[];
        return {
          ...current,
          [config.key]: edit.id
            ? records.map((a) => (a.id === edit.id ? next : a))
            : [...records, next],
        };
      });
      setEdit(null);
      setNotice(lang === "ms" ? "Rekod disimpan." : "Record saved.");
    } catch {
      setError(
        lang === "ms"
          ? "Storan pelayar penuh atau tidak tersedia."
          : "Browser storage is full or unavailable.",
      );
    }
  }
  function moveImage(id: string, direction: number) {
    try {
      updateStore((s) => {
        const gallery = [...s.gallery];
        const index = gallery.findIndex((item) => item.id === id);
        const target = index + direction;
        if (index < 0 || target < 0 || target >= gallery.length) return s;
        [gallery[index], gallery[target]] = [gallery[target], gallery[index]];
        return { ...s, gallery };
      });
    } catch {
      setNotice(
        lang === "ms"
          ? "Susunan tidak dapat disimpan."
          : "Image order could not be saved.",
      );
    }
  }
  function remove() {
    if (!del) return;
    if (
      slug === "collections" &&
      s.gowns.some((g) => g.collection === del.id)
    ) {
      setError(
        lang === "ms"
          ? "Pindahkan atau padam rekaan dalam koleksi ini dahulu."
          : "Move or remove designs in this collection first.",
      );
      return;
    }
    try {
      updateStore((s) => ({
        ...s,
        [config.key]: (s[config.key] as unknown as Item[]).filter(
          (a) => a.id !== del.id,
        ),
        ...(config.key === "gowns"
          ? { saved: s.saved.filter((id) => id !== del.id) }
          : {}),
        ...(config.key === "collections"
          ? {
              savedCollections: s.savedCollections.filter(
                (id) => id !== del.id,
              ),
            }
          : {}),
        ...(config.key === "gallery"
          ? { socialGallery: s.socialGallery.filter((id) => id !== del.id) }
          : {}),
      }));
      setDel(null);
      setNotice(lang === "ms" ? "Rekod dipadam." : "Record deleted.");
    } catch {
      setError(
        lang === "ms"
          ? "Rekod tidak dapat dipadam."
          : "Record could not be deleted.",
      );
    }
  }
  return (
    <>
      <div className="editor-tools">
        <input
          placeholder={tr("Search", lang)}
          aria-label={tr("Search", lang)}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="button" className="btn btn-dark" onClick={() => begin()}>
          <Plus size={16} />
          {tr("Add record", lang)}
        </button>
      </div>
      {slug === "customers" && (
        <p className="small-note">
          {lang === "ms"
            ? "Maklumat pelanggan daripada tempahan dan pertanyaan tersedia di bahagian masing-masing."
            : "Contact details from requests and enquiries are available in their respective modules."}
        </p>
      )}
      {notice && (
        <p role="status" className="toast-note">
          <CheckCircle2 size={17} />
          {notice}
        </p>
      )}
      {matched.length ? (
        <ul className="editor-list">
          {matched.map((item) => (
            <li key={item.id}>
              <div className="editor-row-label">
                {item.image ||
                (Array.isArray(item.gallery) && item.gallery[0]) ? (
                  <div className="editor-thumb">
                    <Photo
                      src={String(item.image || (item.gallery as string[])[0])}
                      alt=""
                      sizes="48px"
                    />
                  </div>
                ) : (
                  <LayoutGrid size={19} />
                )}
                <div>
                  <strong>{itemName(item, lang)}</strong>
                  <small>{String(item.ref || item.email || item.id)}</small>
                </div>
              </div>
              <div className="actions">
                {slug === "gallery" && (
                  <>
                    <button
                      className="icon"
                      type="button"
                      aria-label={
                        (lang === "ms" ? "Gerakkan ke atas" : "Move up") +
                        " " +
                        itemName(item, lang)
                      }
                      onClick={() => moveImage(item.id, -1)}
                      disabled={all[0]?.id === item.id}
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button
                      className="icon"
                      type="button"
                      aria-label={
                        (lang === "ms" ? "Gerakkan ke bawah" : "Move down") +
                        " " +
                        itemName(item, lang)
                      }
                      onClick={() => moveImage(item.id, 1)}
                      disabled={all.at(-1)?.id === item.id}
                    >
                      <ArrowDown size={16} />
                    </button>
                    <label className="checkbox social-check">
                      <input
                        type="checkbox"
                        checked={s.socialGallery.includes(item.id)}
                        onChange={(e) =>
                          updateStore((s) => ({
                            ...s,
                            socialGallery: e.target.checked
                              ? [...s.socialGallery, item.id]
                              : s.socialGallery.filter((id) => id !== item.id),
                          }))
                        }
                      />
                      Instagram
                    </label>
                  </>
                )}
                <button
                  type="button"
                  className="icon"
                  aria-label={tr("Edit", lang) + " " + itemName(item, lang)}
                  onClick={() => begin(item)}
                >
                  <Pencil size={17} />
                </button>
                <button
                  type="button"
                  className="icon"
                  aria-label={tr("Delete", lang) + " " + itemName(item, lang)}
                  onClick={() => {
                    setError("");
                    setDel(item);
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty lang={lang} />
      )}
      <Modal
        open={!!edit}
        onOpenChange={(v) => {
          if (!v) setEdit(null);
        }}
        lang={lang}
        title={
          edit?.id
            ? tr("Edit", lang) + " · " + itemName(edit, lang)
            : tr("Add record", lang)
        }
        className="editor-dialog"
      >
        {edit && (
          <form onSubmit={save} className="form-stack">
            <EditorFields
              fields={config.fields}
              record={edit}
              lang={lang}
              change={(key, value) =>
                setEdit((e) => (e ? { ...e, [key]: value } : e))
              }
            />
            {error && (
              <p role="alert" className="field-error">
                {error}
              </p>
            )}
            <div className="actions">
              <button type="submit" className="btn btn-dark">
                {tr("Save", lang)}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setEdit(null)}
              >
                {tr("Cancel", lang)}
              </button>
            </div>
          </form>
        )}
      </Modal>
      <Modal
        open={!!del}
        onOpenChange={(v) => {
          if (!v) setDel(null);
        }}
        lang={lang}
        title={tr("Delete", lang) + " " + (del ? itemName(del, lang) : "")}
      >
        <p>
          {lang === "ms"
            ? "Rekod ini akan dipadam daripada demo dalam pelayar ini."
            : "This record will be removed from the demo in this browser."}
        </p>
        {error && (
          <p role="alert" className="field-error">
            {error}
          </p>
        )}
        <div className="actions">
          <button className="btn btn-dark" onClick={remove}>
            {tr("Delete", lang)}
          </button>
          <button className="btn btn-outline" onClick={() => setDel(null)}>
            {tr("Cancel", lang)}
          </button>
        </div>
      </Modal>
    </>
  );
}
function SettingsForm({ lang, reviews }: { lang: Lang; reviews: boolean }) {
  const { settings } = useStore();
  const [edits, setEdits] = useState<Record<string, unknown>>({});
  const record: Item = { id: "settings", ...settings, ...edits };
  const [notice, setNotice] = useState("");
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = reviews ? reviewFields : settingsFields;
    const values = Object.fromEntries(
      fields.map(([key]) => [key, record[key]]),
    );
    if (
      reviews &&
      (record.rating || record.reviewCount) &&
      (!record.reviewUrl ||
        !record.rating ||
        !/^\d+(\.\d+)?$/.test(String(record.rating)) ||
        Number(record.rating) < 1 ||
        Number(record.rating) > 5 ||
        !/^\d+$/.test(String(record.reviewCount)) ||
        Number(record.reviewCount) < 1)
    ) {
      setNotice(
        "Enter a verified review link, a rating from 1 to 5 and a review count.",
      );
      return;
    }
    if (
      !reviews &&
      (!String(record.name || "").trim() ||
        !String(record.address || "").trim() ||
        !record.map ||
        !record.mapQuery)
    ) {
      setNotice(
        "Enter the business name, address, Maps URL and Maps search address.",
      );
      return;
    }
    if (
      !reviews &&
      record.whatsapp &&
      !/^\+?[1-9][\d ()-]{6,20}$/.test(String(record.whatsapp))
    ) {
      setNotice("Enter the WhatsApp number in international format.");
      return;
    }
    if (
      fields.some(
        ([key, , type]) =>
          type === "url" &&
          record[key] &&
          !/^https:\/\//.test(String(record[key])),
      )
    ) {
      setNotice("Enter HTTPS links.");
      return;
    }
    try {
      updateStore((s) => ({ ...s, settings: { ...s.settings, ...values } }));
      setNotice(lang === "ms" ? "Tetapan disimpan." : "Settings saved.");
    } catch {
      setNotice(
        lang === "ms"
          ? "Tetapan tidak dapat disimpan."
          : "Settings could not be saved.",
      );
    }
  }
  return (
    <form onSubmit={save} className="form-stack settings-form">
      {reviews && (
        <p className="small-note">
          {lang === "ms"
            ? "Paparkan penarafan hanya selepas menyemak Profil Perniagaan Google butik."
            : "Display a rating only after checking the boutique’s Google Business Profile."}
        </p>
      )}
      <EditorFields
        fields={reviews ? reviewFields : settingsFields}
        record={record}
        lang={lang}
        change={(key, value) => setEdits((r) => ({ ...r, [key]: value }))}
      />
      <div className="actions">
        <button type="submit" className="btn btn-dark">
          {tr("Save", lang)}
        </button>
        <p role="status">{notice}</p>
      </div>
    </form>
  );
}
function Availability({ lang }: { lang: Lang }) {
  const s = useStore();
  const [dayEdits, setDays] = useState<string[]>();
  const [dateEdits, setDates] = useState<string[]>();
  const days = dayEdits ?? s.settings.closedDays.map(String);
  const dates = dateEdits ?? s.closedDates;
  const [date, setDate] = useState("");
  const [windowEdits, setWindows] = useState<string>();
  const windows = windowEdits ?? s.windows.join("\n");
  const [notice, setNotice] = useState("");
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const times = Array.from(
      new Set(
        windows
          .split("\n")
          .map((v) => v.trim())
          .filter(Boolean),
      ),
    );
    if (!times.length || days.length === 7) {
      setNotice(
        lang === "ms"
          ? "Sediakan sekurang-kurangnya satu hari dan satu masa pilihan."
          : "Provide at least one open day and one time preference.",
      );
      return;
    }
    try {
      updateStore((s) => ({
        ...s,
        settings: { ...s.settings, closedDays: days.map(Number) },
        closedDates: date && !dates.includes(date) ? [...dates, date] : dates,
        windows: times,
      }));
      setNotice(lang === "ms" ? "Jadual disimpan." : "Availability saved.");
      setDate("");
    } catch {
      setNotice(
        lang === "ms"
          ? "Jadual tidak dapat disimpan."
          : "Availability could not be saved.",
      );
    }
  }
  return (
    <form className="form-stack settings-form" onSubmit={save}>
      <CustomMultiSelect
        lang={lang}
        label={lang === "ms" ? "Hari tutup" : "Closed weekdays"}
        options={dayNames.map((name, i) => ({
          value: String(i),
          label: lang === "ms" ? dayNamesMs[i] : name,
        }))}
        value={days}
        onChange={setDays}
      />
      <AppointmentDatePicker
        lang={lang}
        label={
          lang === "ms" ? "Tarikh tutup tambahan" : "Additional closed date"
        }
        value={date}
        onChange={setDate}
      />
      {date && (
        <button
          className="text-link"
          type="button"
          onClick={() => {
            setDates(Array.from(new Set([...dates, date])));
            setDate("");
          }}
        >
          {lang === "ms" ? "Tambah tarikh" : "Add date"}
        </button>
      )}
      {dates.length > 0 && (
        <ul className="date-list">
          {[...dates].sort().map((day) => (
            <li key={day}>
              {dateLabel(day, lang)}{" "}
              <button
                type="button"
                className="text-link"
                onClick={() => setDates(dates.filter((v) => v !== day))}
              >
                {tr("Delete", lang)}
              </button>
            </li>
          ))}
        </ul>
      )}
      <label className="form-field">
        {lang === "ms"
          ? "Waktu pilihan (satu setiap baris)"
          : "Time preferences (one per line)"}
        <textarea
          rows={4}
          value={windows}
          onChange={(e) => setWindows(e.target.value)}
        />
      </label>
      <div className="actions">
        <button className="btn btn-dark" type="submit">
          {tr("Save", lang)}
        </button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            setDays(initial.settings.closedDays.map(String));
            setDates([]);
            setWindows(initial.windows.join("\n"));
            setDate("");
          }}
        >
          {lang === "ms" ? "Pulihkan jadual asal" : "Restore default schedule"}
        </button>
      </div>
      <p role="status">{notice}</p>
    </form>
  );
}
function AdminContent({ slug, lang }: { slug: string; lang: Lang }) {
  if (slug === "appointments") return <AppointmentList lang={lang} editable />;
  if (slug === "enquiries") return <EnquiryList lang={lang} editable />;
  if (slug === "availability") return <Availability lang={lang} />;
  if (slug === "settings" || slug === "reviews")
    return <SettingsForm key={slug} lang={lang} reviews={slug === "reviews"} />;
  if (Object.hasOwn(modules, slug))
    return <Editor key={slug} slug={slug as Module} lang={lang} />;
  return <Summary lang={lang} adminView />;
}
