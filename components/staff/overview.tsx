"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckSquare2,
  CircleAlert,
  Download,
  Inbox,
  Shirt,
} from "lucide-react";
import { image, local, url, type Lang } from "@/lib/content";
import {
  demoDay,
  formatStaffDay,
  staffSeed,
  statusCopy,
  type StaffRecord,
} from "@/lib/staff";
import { updateStaff, useStaffData } from "@/lib/staff-store";
import { CustomSelect, Modal, Photo } from "../ui";
import { money, say, Status } from "./records";

function timeLabel(time: string | undefined, lang: Lang) {
  if (!time) return "—";
  const [hour, minute] = time.split(":").map(Number);
  return new Intl.DateTimeFormat(lang === "ms" ? "ms-MY" : "en-MY", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(Date.UTC(2026, 11, 2, hour, minute));
}

export function StaffOverview({ lang }: { lang: Lang }) {
  const { records, settings } = useStaffData();
  const today = records.appointments
    .filter(
      (record) => record.date === demoDay && record.status !== "Cancelled",
    )
    .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
  const tasks = records.tasks
    .filter((record) => record.status !== "Completed")
    .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));
  const metrics = [
    {
      label: say(lang, "Today’s appointments", "Janji temu hari ini"),
      value: today.length,
      route: "appointments",
      Icon: CalendarDays,
    },
    {
      label: say(lang, "Open enquiries", "Pertanyaan terbuka"),
      value: records.enquiries.filter((record) => record.status !== "Closed")
        .length,
      route: "enquiries",
      Icon: Inbox,
    },
    {
      label: say(lang, "Open tasks", "Tugasan terbuka"),
      value: tasks.length,
      route: "tasks",
      Icon: CheckSquare2,
    },
    {
      label: say(lang, "Available pieces", "Busana tersedia"),
      value: records.inventory.filter((record) => record.status === "Available")
        .length,
      route: "inventory",
      Icon: Shirt,
    },
  ];
  const queue = [
    ...tasks.map((record) => ({
      record,
      route: "tasks",
      subtitle: record.owner || say(lang, "Unassigned", "Belum ditugaskan"),
    })),
    ...records.orders
      .filter((record) => record.status === "Ready")
      .map((record) => ({
        record: {
          ...record,
          name: say(lang, "Collection for ", "Pengambilan oleh ") + record.name,
        },
        route: "orders",
        subtitle: record.detail,
      })),
  ];

  return (
    <>
      <section
        className="staff-banner"
        aria-label={say(lang, "Boutique overview", "Ringkasan butik")}
      >
        <div className="staff-banner-image">
          <Photo
            src={image("hero-nikah")}
            alt=""
            sizes="(max-width: 760px) 100vw, 60vw"
          />
        </div>
        <div className="staff-banner-copy">
          <h2>
            {say(lang, "Welcome, ", "Selamat datang, ")}
            <em>{settings.name.split(/\s+/)[0]}.</em>
          </h2>
          <p>
            {today.length}{" "}
            {say(
              lang,
              "appointments on the schedule for the demo day.",
              "janji temu dijadualkan untuk hari demo.",
            )}
          </p>
          <Link href={url("/staff/appointments", lang)}>
            {say(lang, "View schedule", "Lihat jadual")}
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <div className="staff-metrics">
        {metrics.map(({ label, value, route, Icon }) => (
          <Link
            className="staff-metric"
            key={route}
            href={url("/staff/" + route, lang)}
          >
            <span className="staff-metric-icon">
              <Icon size={18} />
            </span>
            <span>
              <strong>{value}</strong>
              <small>{label}</small>
            </span>
            <ArrowRight className="staff-metric-arrow" size={14} />
          </Link>
        ))}
      </div>
      <div className="staff-overview-grid">
        <section className="staff-panel staff-overview-panel">
          <div className="staff-panel-heading">
            <h2>{say(lang, "Today’s schedule", "Jadual hari ini")}</h2>
            <Link href={url("/staff/appointments", lang)}>
              {say(lang, "All appointments", "Semua janji temu")}
              <ArrowRight size={15} />
            </Link>
          </div>
          {today.length > 0 ? (
            <ol className="staff-schedule">
              {today.map((record) => (
                <li key={record.id}>
                  <Link
                    href={
                      url("/staff/appointments", lang) +
                      "?record=" +
                      encodeURIComponent(record.id)
                    }
                  >
                    <time>{timeLabel(record.time, lang)}</time>
                    <span>
                      <strong>{record.name}</strong>
                      <small>{record.detail}</small>
                    </span>
                    <Status lang={lang} value={record.status} />
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="staff-panel-empty">
              {say(
                lang,
                "No appointments on the demo day.",
                "Tiada janji temu pada hari demo.",
              )}
            </p>
          )}
        </section>
        <section className="staff-panel staff-overview-panel">
          <div className="staff-panel-heading">
            <h2>{say(lang, "Work queue", "Senarai kerja")}</h2>
            <Link href={url("/staff/tasks", lang)}>
              {say(lang, "All tasks", "Semua tugasan")}
              <ArrowRight size={15} />
            </Link>
          </div>
          {queue.length > 0 ? (
            <ul className="staff-queue">
              {queue.slice(0, 6).map(({ record, route, subtitle }) => (
                <li key={record.id}>
                  <Link
                    href={
                      url("/staff/" + route, lang) +
                      "?record=" +
                      encodeURIComponent(record.id)
                    }
                  >
                    <span className="staff-queue-icon">
                      {record.category === "High" ? (
                        <CircleAlert size={18} />
                      ) : (
                        <Check size={17} />
                      )}
                    </span>
                    <span>
                      <strong>{record.name}</strong>
                      <small>{subtitle}</small>
                    </span>
                    <ArrowRight size={15} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="staff-panel-empty">
              {say(lang, "The queue is clear.", "Tiada tugasan dalam senarai.")}
            </p>
          )}
        </section>
      </div>
    </>
  );
}

function downloadRows(data: string[][]) {
  const csv = data
    .map((row) =>
      row
        .map((cell) => {
          const value = /^[\s]*[=+\-@]/.test(cell) ? "'" + cell : cell;
          return '"' + value.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
  const href = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }),
  );
  const link = document.createElement("a");
  link.href = href;
  link.download = "hs-bright-staff-demo-report.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 5000);
}

export function StaffReports({ lang }: { lang: Lang }) {
  const { records } = useStaffData();
  const [period, setPeriod] = useState("month");
  const [announced, setAnnounced] = useState(false);
  const periodOptions = [
    { value: "month", label: say(lang, "December 2026", "Disember 2026") },
    {
      value: "all",
      label: say(lang, "All sample activity", "Semua aktiviti contoh"),
    },
  ];
  const inPeriod = (record: StaffRecord) =>
    period === "all" || record.date?.startsWith("2026-12");
  const appointments = records.appointments.filter(inPeriod);
  const orders = records.orders.filter(inPeriod);
  const value = orders
    .filter((record) => record.status !== "Cancelled")
    .reduce((total, record) => total + Number(record.amount || 0), 0);
  const groups = [
    {
      title: say(lang, "Appointments by status", "Janji temu mengikut status"),
      rows: (["Pending", "Confirmed", "Completed", "Cancelled"] as const).map(
        (status) => ({
          label: local(statusCopy[status], lang),
          value: appointments.filter((record) => record.status === status)
            .length,
        }),
      ),
    },
    {
      title: say(lang, "Orders by stage", "Tempahan mengikut peringkat"),
      rows: (
        ["Quoted", "Fitting", "Ready", "Collected", "Cancelled"] as const
      ).map((status) => ({
        label: local(statusCopy[status], lang),
        value: orders.filter((record) => record.status === status).length,
      })),
    },
  ];
  const metrics = [
    [say(lang, "Appointments", "Janji temu"), String(appointments.length)],
    [say(lang, "Orders", "Tempahan"), String(orders.length)],
    [
      say(lang, "Sample order value", "Nilai tempahan contoh"),
      money(value, lang),
    ],
  ];

  return (
    <>
      <div className="staff-report-toolbar">
        <CustomSelect
          label={say(lang, "Report period", "Tempoh laporan")}
          options={periodOptions}
          value={period}
          onChange={setPeriod}
          lang={lang}
        />
        <button
          className="staff-button staff-button-primary"
          onClick={() => {
            downloadRows([
              [
                say(lang, "Report period", "Tempoh laporan"),
                periodOptions.find((option) => option.value === period)!.label,
              ],
              ...metrics,
              ...groups.flatMap((group) => [
                [group.title],
                ...group.rows.map((row) => [row.label, String(row.value)]),
              ]),
            ]);
            setAnnounced(true);
          }}
        >
          <Download size={17} />
          {say(lang, "Download CSV", "Muat turun CSV")}
        </button>
      </div>
      {announced && (
        <p className="staff-notice" role="status">
          {say(lang, "CSV download started.", "Muat turun CSV bermula.")}
        </p>
      )}
      <dl className="staff-report-metrics staff-panel">
        {metrics.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="staff-report-grid">
        {groups.map((group) => (
          <section className="staff-panel staff-report-panel" key={group.title}>
            <h2>{group.title}</h2>
            <ul>
              {group.rows.map((row) => {
                const max = Math.max(
                  1,
                  ...group.rows.map((item) => item.value),
                );
                return (
                  <li key={row.label}>
                    <span>{row.label}</span>
                    <div className="staff-report-track" aria-hidden="true">
                      <div style={{ width: (100 * row.value) / max + "%" }} />
                    </div>
                    <strong>{row.value}</strong>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

export function StaffSettings({ lang }: { lang: Lang }) {
  const { settings } = useStaffData();
  const [name, setName] = useState<string>();
  const [compact, setCompact] = useState<boolean>();
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  return (
    <>
      <section className="staff-panel staff-settings-panel">
        <h2>{say(lang, "Display preferences", "Pilihan paparan")}</h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const staffName = (name ?? settings.name).trim();
            if (!staffName) {
              setError(
                say(lang, "Enter a display name.", "Masukkan nama paparan."),
              );
              return;
            }
            setError("");
            updateStaff((data) => ({
              ...data,
              settings: {
                name: staffName,
                compact: compact ?? data.settings.compact,
              },
            }));
            setNotice(
              say(
                lang,
                "Staff preferences saved.",
                "Pilihan kakitangan disimpan.",
              ),
            );
          }}
        >
          <label className="staff-settings-field">
            {say(lang, "Staff display name", "Nama paparan kakitangan")}
            <input
              required
              maxLength={60}
              value={name ?? settings.name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={compact ?? settings.compact}
              onChange={(event) => setCompact(event.target.checked)}
            />
            {say(lang, "Compact tables", "Jadual padat")}
          </label>
          {error && (
            <p role="alert" className="staff-form-error">
              {error}
            </p>
          )}
          <button className="staff-button staff-button-primary" type="submit">
            {say(lang, "Save preferences", "Simpan pilihan")}
          </button>
        </form>
      </section>
      <section className="staff-panel staff-settings-panel">
        <h2>{say(lang, "Sample records", "Rekod contoh")}</h2>
        <p>
          {say(
            lang,
            "Restore the sample records and preferences for this staff workspace in your current browser tab.",
            "Pulihkan rekod contoh dan pilihan untuk ruang kerja ini dalam tab pelayar semasa.",
          )}
        </p>
        <button
          className="staff-button staff-button-outline"
          onClick={() => setConfirm(true)}
        >
          {say(lang, "Reset demo", "Tetapkan semula demo")}
        </button>
      </section>
      {notice && (
        <p className="staff-notice" role="status">
          {notice}
        </p>
      )}
      <Modal
        open={confirm}
        onOpenChange={setConfirm}
        title={say(
          lang,
          "Reset staff demo?",
          "Tetapkan semula demo kakitangan?",
        )}
        lang={lang}
        className="staff-dialog"
      >
        <p>
          {say(
            lang,
            "This replaces all edits made to the sample workspace in this tab.",
            "Ini menggantikan semua suntingan pada ruang kerja contoh dalam tab ini.",
          )}
        </p>
        <div className="staff-dialog-actions">
          <button
            className="staff-button staff-button-outline"
            onClick={() => setConfirm(false)}
          >
            {say(lang, "Cancel", "Batal")}
          </button>
          <button
            className="staff-button staff-button-danger"
            onClick={() => {
              updateStaff(() => staffSeed);
              setName(undefined);
              setCompact(undefined);
              setConfirm(false);
              setNotice(
                say(
                  lang,
                  "Sample records restored.",
                  "Rekod contoh dipulihkan.",
                ),
              );
            }}
          >
            {say(lang, "Reset demo", "Tetapkan semula demo")}
          </button>
        </div>
      </Modal>
    </>
  );
}

export const demoDateLabel = (lang: Lang) =>
  formatStaffDay(demoDay, lang, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
