"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  List,
  Pencil,
  Search,
  Shirt,
  Trash2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { local, url, type Lang } from "@/lib/content";
import {
  dayPlus,
  demoDay,
  fieldCopy,
  formatStaffDay,
  staffModules,
  statusCopy,
  type StaffData,
  type StaffField,
  type StaffModule,
  type StaffRecord,
  type StaffStatus,
} from "@/lib/staff";
import { updateStaff, useStaffData } from "@/lib/staff-store";
import { DatePicker, TimePicker } from "../date-time";
import { CustomSelect, Modal, Photo } from "../ui";

export const say = (lang: Lang, en: string, ms: string) =>
  lang === "ms" ? ms : en;

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export function Status({ value, lang }: { value: StaffStatus; lang: Lang }) {
  return (
    <span className="staff-status" data-status={value}>
      {local(statusCopy[value], lang)}
    </span>
  );
}

export function recordLabel(
  module: StaffModule,
  field: StaffField,
  lang: Lang,
) {
  if (field === "detail" && module === "team")
    return say(lang, "Role", "Peranan");
  if (field === "category" && module === "team")
    return say(lang, "Team", "Pasukan");
  if (field === "category" && module === "enquiries")
    return say(lang, "Channel", "Saluran");
  if (field === "category" && module === "tasks")
    return say(lang, "Priority", "Keutamaan");
  if (field === "date" && module === "clients")
    return say(lang, "Event date", "Tarikh majlis");
  if (field === "date" && ["orders", "tasks"].includes(module))
    return say(lang, "Due date", "Tarikh akhir");
  if (field === "name" && ["appointments", "orders"].includes(module))
    return say(lang, "Client", "Pelanggan");
  return local(fieldCopy[field], lang);
}
export function money(amount: number, lang: Lang) {
  return new Intl.NumberFormat(lang === "ms" ? "ms-MY" : "en-MY", {
    style: "currency",
    currency: "MYR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount);
}
function fieldValue(field: StaffField, row: StaffRecord, lang: Lang) {
  const value = row[field];
  if (!value) return "—";
  if (field === "date")
    return formatStaffDay(value, lang, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  if (field === "amount") return money(Number(value), lang);
  return value;
}

export function StaffTable({
  module,
  rows,
  lang,
  onSelect,
}: {
  module: StaffModule;
  rows: StaffRecord[];
  lang: Lang;
  onSelect: (record: StaffRecord) => void;
}) {
  const fields = staffModules[module].columns;
  if (rows.length === 0)
    return (
      <div className="staff-empty">
        <Search size={22} />
        <h3>{say(lang, "No records found", "Tiada rekod ditemui")}</h3>
        <p>
          {say(
            lang,
            "Try a different search or clear your filters.",
            "Cuba carian lain atau kosongkan penapis.",
          )}
        </p>
      </div>
    );
  return (
    <div className="staff-table-wrap">
      <table className="staff-table">
        <thead>
          <tr>
            {fields.map((field) => (
              <th key={field} scope="col">
                {recordLabel(module, field, lang)}
              </th>
            ))}
            <th scope="col">{say(lang, "Status", "Status")}</th>
            <th scope="col">
              <span className="sr-only">
                {say(lang, "Open record", "Buka rekod")}
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">
                <button
                  className="staff-row-name"
                  onClick={() => onSelect(row)}
                >
                  {module === "inventory" && (
                    <span className="staff-thumb">
                      {row.photo ? (
                        <Photo src={row.photo} alt="" sizes="48px" />
                      ) : (
                        <Shirt size={18} />
                      )}
                    </span>
                  )}
                  {module === "team" && (
                    <span className="staff-avatar" aria-hidden="true">
                      {initials(row.name)}
                    </span>
                  )}
                  <span>
                    <strong>{row.name}</strong>
                    <small>{row.id}</small>
                  </span>
                </button>
              </th>
              {fields.slice(1).map((field) => (
                <td key={field} data-staff-field={field}>
                  <span className="staff-mobile-label">
                    {recordLabel(module, field, lang)}
                  </span>
                  {fieldValue(field, row, lang)}
                </td>
              ))}
              <td className="staff-row-status">
                <Status value={row.status} lang={lang} />
              </td>
              <td className="staff-row-action">
                <button
                  className="staff-icon"
                  onClick={() => onSelect(row)}
                  aria-label={say(lang, "Open ", "Buka ") + row.name}
                >
                  <ArrowUpRight size={17} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function saveRecord(
  module: StaffModule,
  record: StaffRecord | null,
  values: Omit<StaffRecord, "id">,
) {
  const config = staffModules[module];
  let savedId = record?.id ?? "";
  updateStaff((data) => {
    const rows = data.records[module];
    if (record) {
      return {
        ...data,
        records: {
          ...data.records,
          [module]: rows.map((row) =>
            row.id === record.id ? { ...row, ...values } : row,
          ),
        },
      };
    }
    const current =
      data.serials[module] ??
      Math.max(0, ...rows.map((row) => Number(row.id.split("-").at(-1)) || 0));
    const serial = current + 1;
    savedId = config.prefix + "-" + String(serial).padStart(3, "0");
    return {
      ...data,
      serials: { ...data.serials, [module]: serial },
      records: {
        ...data.records,
        [module]: [...rows, { ...values, id: savedId }],
      },
    };
  });
  return savedId;
}

function StaffRecordForm({
  module,
  record,
  data,
  lang,
  onSave,
  onCancel,
}: {
  module: StaffModule;
  record: StaffRecord | null;
  data: StaffData;
  lang: Lang;
  onSave: (id: string) => void;
  onCancel: () => void;
}) {
  const config = staffModules[module];
  const [status, setStatus] = useState(record?.status ?? config.statuses[0]);
  const [owner, setOwner] = useState(record?.owner ?? "");
  const appointment = module === "appointments";
  const [date, setDate] = useState(
    record?.date ?? (appointment ? demoDay : ""),
  );
  const [time, setTime] = useState(record?.time ?? "");
  const [error, setError] = useState("");
  const activeStaff = data.records.team
    .filter((person) => person.status !== "Inactive")
    .map((person) => person.name);
  const owners = [...new Set([...activeStaff, ...(owner ? [owner] : [])])];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const customValues: Partial<Record<StaffField, string>> = {
      owner,
      date,
      time,
    };
    const values = Object.fromEntries(
      config.fields.map((field) => [
        field,
        customValues[field] ?? String(form.get(field) ?? "").trim(),
      ]),
    ) as Partial<Record<StaffField, string>>;
    const name = values.name;
    if (!name) {
      setError(
        say(
          lang,
          "Enter a name to save this record.",
          "Masukkan nama untuk menyimpan rekod ini.",
        ),
      );
      return;
    }
    if (appointment && (!date || !time)) {
      setError(
        say(
          lang,
          "Choose a date and time for this appointment.",
          "Pilih tarikh dan masa untuk janji temu ini.",
        ),
      );
      return;
    }
    onSave(saveRecord(module, record, { ...values, name, status }));
  }

  return (
    <form className="staff-record-form" onSubmit={submit}>
      <div className="staff-form-grid">
        {config.fields.map((field) => {
          const label = recordLabel(module, field, lang);
          if (field === "date")
            return (
              <DatePicker
                key={field}
                label={label}
                lang={lang}
                value={date}
                onChange={(value) => {
                  setDate(value);
                  setError("");
                }}
                initialMonth={demoDay}
                clearable={!appointment}
                invalid={Boolean(error && appointment && !date)}
              />
            );
          if (field === "time")
            return (
              <TimePicker
                key={field}
                label={label}
                lang={lang}
                value={time}
                onChange={(value) => {
                  setTime(value);
                  setError("");
                }}
                invalid={Boolean(error && appointment && !time)}
              />
            );
          if (field === "owner")
            return (
              <CustomSelect
                key={field}
                lang={lang}
                label={label}
                options={[
                  {
                    value: "",
                    label: say(lang, "Unassigned", "Belum ditugaskan"),
                  },
                  ...owners.map((name) => ({ value: name, label: name })),
                ]}
                value={owner}
                onChange={setOwner}
                placeholder={say(lang, "Unassigned", "Belum ditugaskan")}
              />
            );
          if (field === "notes")
            return (
              <label className="staff-form-wide" key={field}>
                {label}
                <textarea
                  name={field}
                  rows={3}
                  defaultValue={record?.[field]}
                  maxLength={1500}
                />
              </label>
            );
          const type =
            (
              {
                contact: "email",
                phone: "tel",
                amount: "number",
              } as const
            )[field as "contact" | "phone" | "amount"] ?? "text";
          return (
            <label key={field}>
              {label}
              <input
                name={field}
                type={type}
                defaultValue={record?.[field]}
                maxLength={180}
                required={field === "name"}
                {...(field === "amount"
                  ? { min: 0, max: 99999999, step: 0.01 }
                  : {})}
              />
            </label>
          );
        })}
        <CustomSelect
          lang={lang}
          label={say(lang, "Status", "Status")}
          options={config.statuses.map((value) => ({
            value,
            label: local(statusCopy[value], lang),
          }))}
          value={status}
          onChange={(value) => setStatus(value as StaffStatus)}
        />
      </div>
      {error && (
        <p className="staff-form-error" role="alert">
          {error}
        </p>
      )}
      <div className="staff-dialog-actions">
        <button
          type="button"
          className="staff-button staff-button-outline"
          onClick={onCancel}
        >
          {say(lang, "Cancel", "Batal")}
        </button>
        <button className="staff-button staff-button-primary" type="submit">
          {say(lang, "Save record", "Simpan rekod")}
        </button>
      </div>
    </form>
  );
}

type Panel =
  | { mode: "new" }
  | { mode: "detail" | "edit" | "delete"; id: string }
  | null;

function StaffCalendar({
  start,
  selected,
  rows,
  lang,
  onChange,
  onSelect,
}: {
  start: string;
  selected: string;
  rows: StaffRecord[];
  lang: Lang;
  onChange: (date: string) => void;
  onSelect: (date: string) => void;
}) {
  return (
    <div className="staff-calendar">
      <div className="staff-calendar-head">
        <strong>
          {formatStaffDay(start, lang)} –{" "}
          {formatStaffDay(dayPlus(start, 6), lang)}
        </strong>
        <div>
          <button
            className="staff-icon"
            onClick={() => onChange(dayPlus(start, -7))}
            aria-label={say(lang, "Previous week", "Minggu sebelumnya")}
          >
            <ChevronLeft size={19} />
          </button>
          <button
            className="staff-icon"
            onClick={() => onChange(dayPlus(start, 7))}
            aria-label={say(lang, "Next week", "Minggu seterusnya")}
          >
            <ChevronRight size={19} />
          </button>
        </div>
      </div>
      <div className="staff-calendar-grid">
        {Array.from({ length: 7 }, (_, index) => {
          const date = dayPlus(start, index);
          const count = rows.filter((record) => record.date === date).length;
          return (
            <button
              className="staff-day"
              aria-pressed={date === selected}
              key={date}
              onClick={() => onSelect(date)}
            >
              <small>{formatStaffDay(date, lang, { weekday: "short" })}</small>
              <strong>{Number(date.slice(-2))}</strong>
              <span>
                {count} {say(lang, "booked", "tempahan")}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function RecordsPage({
  module,
  lang,
  target,
  create,
}: {
  module: StaffModule;
  lang: Lang;
  target?: string;
  create?: boolean;
}) {
  const data = useStaffData();
  const config = staffModules[module];
  const rows = data.records[module];
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [calendar, setCalendar] = useState(false);
  const [week, setWeek] = useState(dayPlus(demoDay, -2));
  const [day, setDay] = useState(demoDay);
  const [panel, setPanel] = useState<Panel>(null);
  const [message, setMessage] = useState("");
  const currentPanel =
    panel ??
    (create
      ? { mode: "new" as const }
      : target
        ? { mode: "detail" as const, id: target }
        : null);
  const record =
    currentPanel && "id" in currentPanel
      ? rows.find((row) => row.id === currentPanel.id)
      : undefined;
  const statusLabel = say(lang, "Status", "Status");
  const filterName = say(lang, "All statuses", "Semua status");
  const searchLabel = say(lang, "Search records", "Cari rekod");
  const needle = query.trim().toLowerCase();
  const filtered = rows.filter(
    (row) =>
      (!filter || row.status === filter) &&
      (!calendar || row.date === day) &&
      (!needle ||
        [
          row.id,
          ...Object.values(row),
          local(statusCopy[row.status], lang),
        ].some((value) => String(value).toLocaleLowerCase().includes(needle))),
  );
  if (module === "appointments")
    filtered.sort((left, right) =>
      ((left.date ?? "") + (left.time ?? "")).localeCompare(
        (right.date ?? "") + (right.time ?? ""),
      ),
    );
  else if (module === "team")
    filtered.sort((left, right) => left.name.localeCompare(right.name));

  const mode = currentPanel?.mode;
  const title =
    mode === "new"
      ? say(lang, "New ", "Tambah ") + local(config.singular, lang)
      : mode === "edit"
        ? say(lang, "Edit record", "Sunting rekod")
        : mode === "delete"
          ? say(lang, "Delete record?", "Padam rekod?")
          : (record?.name ??
            say(lang, "Record unavailable", "Rekod tidak tersedia"));

  function close() {
    setPanel(null);
    if (target || create)
      router.replace(url("/staff/" + module, lang), { scroll: false });
  }

  function remove() {
    if (!record) return;
    updateStaff((current) => ({
      ...current,
      records: {
        ...current.records,
        [module]: current.records[module].filter(
          (entry) => entry.id !== record.id,
        ),
      },
    }));
    setMessage(say(lang, "Record deleted.", "Rekod dipadam."));
    close();
  }

  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(""), 5000);
    return () => window.clearTimeout(timeout);
  }, [message]);

  return (
    <>
      {message && (
        <p className="staff-notice" role="status">
          {message}
        </p>
      )}
      {module === "appointments" && (
        <div
          className="staff-tabs"
          aria-label={say(lang, "Appointment view", "Paparan janji temu")}
        >
          <button aria-pressed={!calendar} onClick={() => setCalendar(false)}>
            <List size={17} />
            {say(lang, "List", "Senarai")}
          </button>
          <button aria-pressed={calendar} onClick={() => setCalendar(true)}>
            <CalendarDays size={17} />
            {say(lang, "Week", "Minggu")}
          </button>
        </div>
      )}
      {calendar && (
        <StaffCalendar
          start={week}
          selected={day}
          rows={rows}
          lang={lang}
          onChange={(value) => {
            setWeek(value);
            setDay(value);
          }}
          onSelect={setDay}
        />
      )}
      <div className="staff-panel">
        <div className="staff-toolbar">
          <div className="staff-input staff-list-search">
            <Search size={18} aria-hidden="true" />
            <input
              aria-label={searchLabel}
              placeholder={searchLabel}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button
                className="staff-icon"
                aria-label={say(lang, "Clear search", "Kosongkan carian")}
                onClick={() => setQuery("")}
              >
                <X size={16} />
              </button>
            )}
          </div>
          <CustomSelect
            lang={lang}
            label={statusLabel}
            options={[
              { value: "", label: filterName },
              ...config.statuses.map((value) => ({
                value,
                label: local(statusCopy[value], lang),
              })),
            ]}
            value={filter}
            onChange={setFilter}
            placeholder={filterName}
          />
        </div>
        <StaffTable
          module={module}
          rows={filtered}
          lang={lang}
          onSelect={(entry) => setPanel({ mode: "detail", id: entry.id })}
        />
        <p className="staff-table-count">
          {filtered.length} {say(lang, "of", "daripada")} {rows.length}{" "}
          {say(lang, "records", "rekod")}
        </p>
      </div>
      <Modal
        open={Boolean(currentPanel)}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        title={title}
        lang={lang}
        className="staff-dialog"
      >
        {(mode === "new" || (mode === "edit" && record)) && (
          <StaffRecordForm
            key={mode + (record?.id ?? "")}
            module={module}
            record={record ?? null}
            data={data}
            lang={lang}
            onSave={(id) => {
              setMessage(say(lang, "Record saved.", "Rekod disimpan."));
              setPanel({ mode: "detail", id });
            }}
            onCancel={() =>
              record ? setPanel({ mode: "detail", id: record.id }) : close()
            }
          />
        )}
        {mode === "detail" && record && (
          <>
            <div className="staff-detail-meta">
              <span>{record.id}</span>
              <Status value={record.status} lang={lang} />
            </div>
            <dl className="staff-detail-fields">
              {config.fields
                .filter((field) => field !== "name" && record[field])
                .map((field) => (
                  <div key={field}>
                    <dt>{recordLabel(module, field, lang)}</dt>
                    <dd>{fieldValue(field, record, lang)}</dd>
                  </div>
                ))}
            </dl>
            <div className="staff-dialog-actions staff-record-actions">
              <button
                className="staff-button staff-button-danger"
                onClick={() => setPanel({ mode: "delete", id: record.id })}
              >
                <Trash2 size={16} />
                {say(lang, "Delete", "Padam")}
              </button>
              <button
                className="staff-button staff-button-primary"
                onClick={() => setPanel({ mode: "edit", id: record.id })}
              >
                <Pencil size={15} />
                {say(lang, "Edit record", "Sunting rekod")}
              </button>
            </div>
          </>
        )}
        {mode === "delete" && record && (
          <>
            <p>
              {say(
                lang,
                "Remove this sample record from the current staff workspace?",
                "Padam rekod contoh ini daripada ruang kerja kakitangan semasa?",
              )}
            </p>
            <div className="staff-dialog-actions">
              <button
                className="staff-button staff-button-outline"
                onClick={() => setPanel({ mode: "detail", id: record.id })}
              >
                {say(lang, "Cancel", "Batal")}
              </button>
              <button
                className="staff-button staff-button-danger"
                onClick={remove}
              >
                {say(lang, "Delete record", "Padam rekod")}
              </button>
            </div>
          </>
        )}
        {currentPanel && mode !== "new" && !record && (
          <p>
            {say(
              lang,
              "This record is unavailable in the current demo session.",
              "Rekod ini tiada dalam sesi demo semasa.",
            )}
          </p>
        )}
      </Modal>
    </>
  );
}
