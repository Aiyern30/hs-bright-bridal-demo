"use client";

import { AppointmentDatePicker } from "./date-time";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CalendarDays, Check, CheckCircle2 } from "lucide-react";
import {
  b,
  local,
  colours,
  styles,
  sizes,
  services,
  eventOptions,
  image,
  type Lang,
} from "@/lib/content";
import {
  addAppointment,
  appointmentDateAllowed,
  dateLabel,
  malaysiaToday,
  type Appointment,
  useStore,
} from "@/lib/store";
import { tr } from "@/lib/i18n";
import {
  AppointmentTimePicker,
  Btn,
  CollectionSelector,
  CountrySelector,
  CustomSelect,
  EventTypeSelector,
  GownColourSelector,
  GownSizeSelector,
  GownStyleSelector,
  Photo,
  colourOptions,
  optionsFor,
  styleOptions,
} from "./ui";
import { WhatsAppButton } from "./enquiry";

const types = [
  "Nikah Fitting",
  "Sanding Fitting",
  "Bridal Rental Consultation",
  "Made-to-Measure Consultation",
  "Package Consultation",
];
const steps = [
  "Appointment type",
  "Wedding event",
  "Wedding date",
  "Appointment date",
  "Preferred time",
  "Attendees",
  "Bridal preferences",
  "Contact details",
  "Review and submit",
];
const countries = [
  "Malaysia",
  "Singapore",
  "Brunei",
  "Indonesia",
  "Thailand",
  "Other",
];
const baseContact = z.object({
  name: z.string().trim().min(2),
  email: z.email(),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d ()-]{7,22}$/),
  country: z.enum(countries),
});
type Draft = Omit<Appointment, "id" | "created" | "status">;
export function Booking({
  lang,
  presetCollection = "",
  presetGown = "",
  presetType = "",
}: {
  lang: Lang;
  presetCollection?: string;
  presetGown?: string;
  presetType?: string;
}) {
  const s = useStore();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [draft, setDraft] = useState<Draft>({
    type: types.includes(presetType) ? presetType : "",
    event: "",
    weddingDate: "",
    date: "",
    time: "",
    attendees: "",
    colour: "",
    silhouette: "",
    size: "",
    collection: presetCollection,
    service: "",
    name: "",
    email: "",
    phone: "",
    country: "Malaysia",
    referenceItem: presetGown,
  });
  const {
    register,
    getValues,
    formState: { errors },
    setError: setContactError,
    clearErrors,
  } = useForm({ defaultValues: { name: "", email: "", phone: "" } });
  function choose<K extends keyof Draft>(key: K, value: Draft[K]) {
    setError("");
    setDraft((d) => ({ ...d, [key]: value }));
  }
  function fail(key: string) {
    setError(key);
    return false;
  }
  const allowed = (day: string) =>
    appointmentDateAllowed(day, s) &&
    (!draft.weddingDate || day <= draft.weddingDate);
  function advance() {
    if (step === 0 && !draft.type) return fail("required");
    if (step === 1 && !draft.event) return fail("required");
    if (step === 2 && draft.weddingDate && draft.weddingDate < malaysiaToday())
      return fail("date");
    if (step === 3 && !allowed(draft.date)) return fail("date");
    if (step === 4 && !s.windows.includes(draft.time)) return fail("required");
    if (step === 5 && !draft.attendees) return fail("required");
    if (step === 7) {
      clearErrors();
      const result = baseContact.safeParse({
        ...getValues(),
        country: draft.country,
      });
      if (!result.success) {
        result.error.issues.forEach((issue) => {
          const field = issue.path[0];
          if (field === "name" || field === "email" || field === "phone")
            setContactError(field, { type: "manual" });
        });
        return fail("contact");
      }
      setDraft((d) => ({ ...d, ...result.data }));
    }
    if (step === 8) {
      if (!allowed(draft.date)) {
        setStep(3);
        return fail("date");
      }
      if (!s.windows.includes(draft.time)) {
        setStep(4);
        return fail("required");
      }
      try {
        setReference(addAppointment(draft));
      } catch {
        return fail("storage");
      }
    } else setStep(step + 1);
    setError("");
  }
  const label = (label: string) => tr(label, lang);
  const helper = [
    b(
      "Choose the fitting or consultation you would like to request.",
      "Pilih sesi mencuba atau konsultasi yang anda inginkan.",
    ),
    b(
      "Tell us which celebration you are dressing for.",
      "Beritahu kami majlis yang akan diraikan.",
    ),
    b(
      "Share the event date if you already have one. You can continue without a date.",
      "Kongsikan tarikh majlis jika sudah ditetapkan. Anda boleh meneruskan tanpa tarikh.",
    ),
    b(
      "Select a preferred visit date. Closed days are unavailable in the calendar.",
      "Pilih tarikh lawatan. Hari tutup tidak boleh dipilih dalam kalendar.",
    ),
    b(
      "Choose a preferred time window for your request.",
      "Pilih waktu yang sesuai untuk permohonan anda.",
    ),
    b(
      "Include yourself and everyone coming with you.",
      "Masukkan bilangan termasuk anda dan tetamu yang akan hadir.",
    ),
    b(
      "Tell us what you have in mind. These preferences are optional.",
      "Kongsikan pilihan anda. Maklumat ini tidak wajib.",
    ),
    b(
      "Use sample details for this demonstration.",
      "Gunakan butiran contoh untuk demonstrasi ini.",
    ),
    b(
      "Check your details. The fitting is subject to boutique confirmation.",
      "Semak butiran anda. Sesi mencuba tertakluk pada pengesahan butik.",
    ),
  ];
  const errorsByKey: Record<string, [string, string]> = {
    required: b(
      "Choose an option to continue.",
      "Pilih satu pilihan untuk meneruskan.",
    ),
    date: b("Choose a valid date.", "Pilih tarikh yang sah."),
    contact: b(
      "Enter a name, valid email and phone number.",
      "Masukkan nama, e-mel dan nombor telefon yang sah.",
    ),
    storage: b(
      "This browser could not save your request.",
      "Pelayar ini tidak dapat menyimpan permohonan anda.",
    ),
  };
  const collectionName = s.collections.find(
    (c) => c.id === draft.collection,
  )?.name;
  if (reference)
    return (
      <section className="section wrap">
        <div className="confirmation booking-success" role="status">
          <CheckCircle2 size={40} />
          <h2>
            {lang === "ms"
              ? "Permohonan disimpan"
              : "Appointment request saved"}
          </h2>
          <p className="reference">{reference}</p>
          <p>
            {lang === "ms"
              ? "Permohonan demo ini disimpan dalam pelayar ini. Status awal ialah Menunggu."
              : "This demo request is stored in this browser. Its initial status is Pending."}
          </p>
          <div className="actions">
            <Btn href="/account/appointments" lang={lang}>
              {label("Appointments")}
            </Btn>
            <WhatsAppButton
              lang={lang}
              details={{
                collection: collectionName ? local(collectionName, lang) : "",
                gown: draft.referenceItem,
                event: label(draft.event),
                date: dateLabel(draft.weddingDate, lang),
              }}
            />
          </div>
        </div>
      </section>
    );
  return (
    <div className="wrap section booking-layout">
      <aside className="booking-sidebar">
        <div className="booking-photo">
          <Photo
            src={image("fitting")}
            alt={
              lang === "ms"
                ? "Konsep sesi mencuba busana pengantin"
                : "Bridal fitting editorial concept"
            }
          />
          <div>
            <CalendarDays size={20} />
            <p>{local(s.settings.appointmentNotice, lang)}</p>
            <small>{s.settings.address}</small>
          </div>
        </div>
        <ol className="booking-steps">
          {steps.map((name, i) => (
            <li key={name} aria-current={step === i ? "step" : undefined}>
              <span>{i < step ? <Check size={14} /> : i + 1}</span>
              {label(name)}
            </li>
          ))}
        </ol>
      </aside>
      <form
        className="booking-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          advance();
        }}
      >
        <div className="progress-header">
          <span>
            {lang === "ms" ? "Langkah" : "Step"} {step + 1} / 9
          </span>
          <progress
            max={9}
            value={step + 1}
            aria-label={
              lang === "ms" ? "Kemajuan permohonan" : "Request progress"
            }
          />
        </div>
        <h2>{label(steps[step])}</h2>
        <p className="muted">{local(helper[step], lang)}</p>
        {draft.referenceItem && (
          <p className="small-note">
            {label("View Design")} · {draft.referenceItem}
          </p>
        )}
        <div className="booking-fields">
          {step === 0 && (
            <CustomSelect
              lang={lang}
              label={label(steps[0])}
              options={optionsFor(types, lang)}
              value={draft.type}
              onChange={(v) => choose("type", v)}
              invalid={!!error}
            />
          )}
          {step === 1 && (
            <EventTypeSelector
              lang={lang}
              label={label(steps[1])}
              options={optionsFor(eventOptions, lang)}
              value={draft.event}
              onChange={(v) => choose("event", v)}
              invalid={!!error}
            />
          )}
          {step === 2 && (
            <>
              <AppointmentDatePicker
                lang={lang}
                label={label(steps[2])}
                value={draft.weddingDate}
                onChange={(v) => choose("weddingDate", v)}
                invalid={!!error}
              />
              {draft.weddingDate && (
                <button
                  type="button"
                  className="text-link"
                  onClick={() => choose("weddingDate", "")}
                >
                  {lang === "ms" ? "Buang tarikh" : "Remove date"}
                </button>
              )}
            </>
          )}
          {step === 3 && (
            <AppointmentDatePicker
              lang={lang}
              label={label(steps[3])}
              value={draft.date}
              onChange={(v) => choose("date", v)}
              isAllowed={allowed}
              invalid={!!error}
            />
          )}
          {step === 4 && (
            <AppointmentTimePicker
              lang={lang}
              label={label(steps[4])}
              options={optionsFor(s.windows, lang)}
              value={draft.time}
              onChange={(v) => choose("time", v)}
              invalid={!!error}
            />
          )}
          {step === 5 && (
            <CustomSelect
              lang={lang}
              label={label(steps[5])}
              options={optionsFor(["1", "2", "3", "4", "5+"], lang)}
              value={draft.attendees}
              onChange={(v) => choose("attendees", v)}
              invalid={!!error}
            />
          )}
          {step === 6 && (
            <div className="form-grid">
              <GownColourSelector
                lang={lang}
                label={label("Colour")}
                options={[
                  { value: "", label: label("No preference") },
                  ...colourOptions(colours, lang),
                ]}
                value={draft.colour}
                placeholder={label("No preference")}
                onChange={(v) => choose("colour", v)}
              />
              <GownStyleSelector
                lang={lang}
                label={label("Silhouette")}
                options={[
                  { value: "", label: label("No preference") },
                  ...styleOptions(styles, lang),
                ]}
                value={draft.silhouette}
                placeholder={label("No preference")}
                onChange={(v) => choose("silhouette", v)}
              />
              <GownSizeSelector
                lang={lang}
                label={label("Size")}
                options={optionsFor(["", ...sizes], lang).map((o) =>
                  o.value ? o : { ...o, label: label("No preference") },
                )}
                value={draft.size}
                placeholder={label("No preference")}
                onChange={(v) => choose("size", v)}
              />
              <CollectionSelector
                lang={lang}
                label={label("Collection")}
                options={[
                  { value: "", label: label("No preference") },
                  ...s.collections.map((c) => ({
                    value: c.id,
                    label: local(c.name, lang),
                  })),
                ]}
                value={draft.collection}
                placeholder={label("No preference")}
                onChange={(v) => choose("collection", v)}
              />
              <CustomSelect
                lang={lang}
                label={label("Service")}
                options={[
                  { value: "", label: label("No preference") },
                  ...optionsFor(services, lang),
                ]}
                value={draft.service}
                placeholder={label("No preference")}
                onChange={(v) => choose("service", v)}
              />
            </div>
          )}
          {step === 7 && (
            <div className="form-grid">
              {(["name", "email", "phone"] as const).map((field, i) => (
                <label key={field} className="form-field">
                  {label(["Full name", "Email", "Phone"][i])}
                  <input
                    {...register(field)}
                    aria-invalid={!!errors[field]}
                    type={
                      field === "email"
                        ? "email"
                        : field === "phone"
                          ? "tel"
                          : "text"
                    }
                    autoComplete={field === "phone" ? "tel" : field}
                  />
                </label>
              ))}
              <CountrySelector
                lang={lang}
                label={label("Country")}
                options={optionsFor(countries, lang)}
                value={draft.country}
                onChange={(v) => choose("country", v)}
              />
            </div>
          )}
          {step === 8 && (
            <dl className="review-list">
              {[
                [steps[0], label(draft.type)],
                [steps[1], label(draft.event)],
                [steps[2], dateLabel(draft.weddingDate, lang)],
                [steps[3], dateLabel(draft.date, lang)],
                [steps[4], label(draft.time)],
                [steps[5], draft.attendees],
                ["Colour", label(draft.colour)],
                ["Silhouette", label(draft.silhouette)],
                ["Size", draft.size],
                [
                  "Collection",
                  collectionName ? local(collectionName, lang) : "",
                ],
                ["Service", label(draft.service)],
                ["Name", draft.name],
                ["Email", draft.email],
                ["Phone", draft.phone],
                ["Country", label(draft.country)],
              ]
                .filter(([, value]) => value)
                .map(([key, value]) => (
                  <div key={key}>
                    <dt>{label(key)}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
          )}
        </div>
        {error && (
          <p role="alert" className="field-error">
            {local(errorsByKey[error], lang)}
          </p>
        )}
        <div className="booking-buttons">
          {step > 0 && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setError("");
                setStep(step - 1);
              }}
            >
              {label("Back")}
            </button>
          )}
          <button type="submit" className="btn btn-dark">
            {label(step === 8 ? "Submit request" : "Continue")}
          </button>
        </div>
      </form>
    </div>
  );
}
