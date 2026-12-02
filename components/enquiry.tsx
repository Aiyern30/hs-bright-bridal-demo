"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Copy, MessageCircle, CheckCircle2 } from "lucide-react";
import { type Lang, url } from "@/lib/content";
import { tr } from "@/lib/i18n";
import { addEnquiry, useStore } from "@/lib/store";
import { Btn, Modal } from "./ui";

export type MessageDetails = {
  collection?: string;
  gown?: string;
  event?: string;
  date?: string;
  package?: string;
};
export function enquiryMessage(
  lang: Lang,
  details: MessageDetails = {},
  name = "HS BRIGHT",
) {
  const labels = [
    ["collection", "Collection", "Koleksi"],
    ["gown", "Gown", "Busana"],
    ["event", "Wedding Event", "Majlis Perkahwinan"],
    ["date", "Preferred Wedding Date", "Tarikh Perkahwinan Pilihan"],
    ["package", "Package", "Pakej"],
  ] as const;
  const fields = labels
    .filter(([key]) => details[key])
    .map(([key, en, ms]) => (lang === "ms" ? ms : en) + ": " + details[key]);
  return [
    lang === "ms" ? "Salam " + name + "!" : "Hello " + name + "!",
    lang === "ms"
      ? "Saya ingin bertanya tentang koleksi pengantin anda."
      : "I would like to enquire about your bridal collection.",
    fields.join("\n"),
    lang === "ms"
      ? "Boleh kongsikan maklumat lanjut?"
      : "Could you please share more details?",
  ]
    .filter(Boolean)
    .join("\n\n");
}
export function WhatsAppButton({
  lang,
  details,
}: {
  lang: Lang;
  details?: MessageDetails;
}) {
  const s = useStore();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailure, setCopyFailure] = useState(false);
  const message = enquiryMessage(lang, details, s.settings.name);
  const number = s.settings.whatsapp.replace(/\D/g, "");
  if (number)
    return (
      <a
        className="btn btn-outline whatsapp"
        href={
          "https://wa.me/" + number + "?text=" + encodeURIComponent(message)
        }
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle size={17} />
        {tr("WhatsApp Enquiry", lang)}
      </a>
    );
  return (
    <>
      <button
        type="button"
        className="btn btn-outline whatsapp"
        onClick={() => {
          setOpen(true);
          setCopied(false);
          setCopyFailure(false);
        }}
      >
        <MessageCircle size={17} />
        {tr("WhatsApp Enquiry", lang)}
      </button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        lang={lang}
        title={tr("WhatsApp Enquiry", lang)}
      >
        <p className="muted">
          {lang === "ms"
            ? "Salin mesej ini untuk menghubungi butik melalui saluran pilihannya atau buka borang pertanyaan."
            : "Copy this message to contact the boutique through its preferred channel, or open the enquiry form."}
        </p>
        <textarea
          aria-label={tr("Message", lang)}
          className="message-preview"
          value={message}
          readOnly
          rows={7}
          onFocus={(e) => e.target.select()}
        />
        <div className="actions">
          <button
            type="button"
            className="btn btn-dark"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(message);
                setCopied(true);
              } catch {
                setCopyFailure(true);
              }
            }}
          >
            <Copy size={17} />
            {tr(copied ? "Message copied" : "Copy message", lang)}
          </button>
          <Btn
            href={
              url("/contact", lang) +
              "?message=" +
              encodeURIComponent(message) +
              "#enquiry"
            }
            lang={lang}
            variant="outline"
          >
            {tr("General enquiry", lang)}
          </Btn>
        </div>
        {copyFailure && (
          <p role="status">
            {lang === "ms"
              ? "Pilih teks mesej dan salin secara manual."
              : "Select the message text and copy it manually."}
          </p>
        )}
      </Modal>
    </>
  );
}
const enquirySchema = z.object({
  name: z.string().trim().min(2),
  email: z.email(),
  phone: z
    .string()
    .trim()
    .refine((v) => !v || /^\+?[\d ()-]{7,22}$/.test(v)),
  message: z.string().trim().min(10).max(2000),
});
export function EnquiryForm({
  lang,
  prefill = "",
}: {
  lang: Lang;
  prefill?: string;
}) {
  type Form = z.infer<typeof enquirySchema>;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Form>({
    defaultValues: { name: "", email: "", phone: "", message: prefill },
  });
  const [saved, setSaved] = useState("");
  const [fail, setFail] = useState(false);
  const malformed =
    lang === "ms" ? "Sila masukkan maklumat yang sah." : "Enter a valid value.";
  if (saved)
    return (
      <div className="confirmation" role="status">
        <CheckCircle2 size={30} />
        <h3>{lang === "ms" ? "Pertanyaan disimpan" : "Enquiry saved"}</h3>
        <p>
          {saved} ·{" "}
          {lang === "ms"
            ? "Disimpan dalam pelayar ini untuk demo."
            : "Saved in this browser for the demo."}
        </p>
        <Btn href="/account/enquiries" lang={lang}>
          {tr("Enquiries", lang)}
        </Btn>
      </div>
    );
  return (
    <form
      className="form-stack"
      noValidate
      onSubmit={handleSubmit((data) => {
        const result = enquirySchema.safeParse(data);
        if (!result.success) {
          result.error.issues.forEach((issue) =>
            setError(issue.path[0] as keyof Form, { message: malformed }),
          );
          return;
        }
        try {
          setSaved(addEnquiry(result.data));
        } catch {
          setFail(true);
        }
      })}
    >
      {(["name", "email", "phone", "message"] as const).map((field, i) => (
        <label key={field} className="form-field">
          {tr(["Full name", "Email", "Phone", "Message"][i], lang)}
          {field === "phone" && (lang === "ms" ? " (pilihan)" : " (optional)")}
          {field === "message" ? (
            <textarea
              rows={6}
              maxLength={2000}
              {...register(field)}
              aria-invalid={!!errors[field]}
            />
          ) : (
            <input
              type={
                field === "email" ? "email" : field === "phone" ? "tel" : "text"
              }
              autoComplete={field === "phone" ? "tel" : field}
              {...register(field)}
              aria-invalid={!!errors[field]}
            />
          )}
          {errors[field] && (
            <span className="field-error">{errors[field]?.message}</span>
          )}
        </label>
      ))}
      <p className="small-note">
        {lang === "ms"
          ? "Demo ini menyimpan pertanyaan dalam pelayar anda. Gunakan butiran contoh."
          : "This demo stores enquiries in your browser. Use sample contact details."}
      </p>
      {fail && (
        <p role="alert" className="field-error">
          {lang === "ms"
            ? "Pelayar tidak dapat menyimpan pertanyaan."
            : "The browser could not save the enquiry."}
        </p>
      )}
      <button className="btn btn-dark" type="submit">
        {tr("Send enquiry", lang)}
      </button>
    </form>
  );
}
