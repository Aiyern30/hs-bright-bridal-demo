"use client";

import * as Popover from "@radix-ui/react-popover";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
} from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Lang } from "@/lib/content";
import { tr } from "@/lib/i18n";
import { dateLabel, isoDay, malaysiaToday } from "@/lib/store";

type DatePickerProps = {
  value: string;
  onChange: (day: string) => void;
  lang: Lang;
  label: string;
  isAllowed?: (day: string) => boolean;
  min?: string;
  initialMonth?: string;
  invalid?: boolean;
  clearable?: boolean;
};

const dateStep: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

export function DatePicker({
  value,
  onChange,
  lang,
  label,
  isAllowed,
  min,
  initialMonth,
  invalid,
  clearable,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("");
  const heading = useId();
  const today = malaysiaToday();
  const current = view || value || initialMonth || min || today;
  const [year, month] = current.split("-").map(Number);
  function calendarDate(day: number, monthOffset = 0) {
    const date = new Date(0);
    date.setFullYear(year, month - 1 + monthOffset, day);
    return date;
  }
  const first = calendarDate(1);
  const offset = (first.getDay() + 6) % 7;
  const days = calendarDate(0, 1).getDate();
  const locale = lang === "ms" ? "ms-MY" : "en-MY";
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const previous = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const valid = (day: string) =>
    (!min || day >= min) && (!isAllowed || isAllowed(day));
  const shift = (delta: number) => setView(isoDay(calendarDate(1, delta)));
  const canGoBack = min
    ? current.slice(0, 7) > min.slice(0, 7)
    : year > 1 || month > 1;
  const canGoForward = year < 9999 || month < 12;

  function toggle(nextOpen: boolean) {
    if (nextOpen) setView("");
    setOpen(nextOpen);
  }
  function select(day: string) {
    onChange(day);
    setOpen(false);
  }

  return (
    <div className="select-field temporal-field">
      <label>{label}</label>
      <Popover.Root open={open} onOpenChange={toggle}>
        <Popover.Trigger
          className="select-trigger temporal-trigger"
          aria-label={label + (value ? " " + dateLabel(value, lang) : "")}
          aria-invalid={invalid}
          data-value-present={Boolean(value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              toggle(true);
            }
          }}
        >
          <span>
            {value ? dateLabel(value, lang) : tr("Choose a date", lang)}
          </span>
          <span className="temporal-icon">
            <CalendarDays size={17} aria-hidden="true" />
          </span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className="select-pop temporal-pop date-pop"
            aria-label={label}
            align="start"
            sideOffset={6}
            collisionPadding={12}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              const available = cells.current
                .slice(0, days)
                .filter((cell) => cell && !cell.disabled);
              (
                available.find(
                  (cell) => cell?.getAttribute("aria-pressed") === "true",
                ) ||
                available.find(
                  (cell) => cell?.getAttribute("aria-current") === "date",
                ) ||
                available[0] ||
                (previous.current?.disabled ? next.current : previous.current)
              )?.focus();
            }}
          >
            <div className="calendar-head">
              <button
                ref={previous}
                type="button"
                className="icon"
                aria-label={tr("Previous", lang)}
                onClick={() => shift(-1)}
                disabled={!canGoBack}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <strong id={heading} aria-live="polite">
                {new Intl.DateTimeFormat(locale, {
                  month: "long",
                  year: "numeric",
                }).format(first)}
              </strong>
              <button
                ref={next}
                type="button"
                className="icon"
                aria-label={tr("Next", lang)}
                onClick={() => shift(1)}
                disabled={!canGoForward}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
            <div
              className="calendar-grid"
              role="group"
              aria-labelledby={heading}
            >
              {Array.from({ length: 7 }, (_, i) => (
                <span
                  className="calendar-weekday"
                  aria-hidden="true"
                  key={"w" + i}
                >
                  {new Intl.DateTimeFormat(locale, { weekday: "short" }).format(
                    new Date(2025, 5, 2 + i),
                  )}
                </span>
              ))}
              {Array.from({ length: offset }, (_, i) => (
                <span key={"e" + i} />
              ))}
              {Array.from({ length: days }, (_, i) => {
                const day = isoDay(calendarDate(i + 1));
                return (
                  <button
                    type="button"
                    ref={(element) => {
                      cells.current[i] = element;
                    }}
                    key={day}
                    aria-label={dateLabel(day, lang)}
                    aria-current={day === today ? "date" : undefined}
                    aria-pressed={day === value}
                    disabled={!valid(day)}
                    onKeyDown={(event) => {
                      const step = dateStep[event.key];
                      if (!step) return;
                      event.preventDefault();
                      let target = i + step;
                      while (
                        target >= 0 &&
                        target < days &&
                        cells.current[target]?.disabled
                      )
                        target += Math.sign(step);
                      if (target >= 0 && target < days)
                        cells.current[target]?.focus();
                    }}
                    onClick={() => select(day)}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className="temporal-footer date-footer">
              {clearable && value ? (
                <button
                  type="button"
                  className="temporal-link"
                  onClick={() => select("")}
                >
                  {lang === "ms" ? "Kosongkan tarikh" : "Clear date"}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                className="temporal-link"
                onClick={() => setView(today)}
                disabled={
                  !valid(today) && current.slice(0, 7) === today.slice(0, 7)
                }
              >
                {lang === "ms" ? "Ke hari ini" : "Go to today"}
              </button>
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}

export function AppointmentDatePicker(props: Omit<DatePickerProps, "min">) {
  return <DatePicker {...props} min={malaysiaToday()} />;
}

const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const minutes = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0"),
);

function TimeColumn({
  label,
  values,
  value,
  onChange,
}: {
  label: string;
  values: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const targets: Record<string, number> = {
      ArrowUp: index - 1,
      ArrowDown: index + 1,
      Home: 0,
      End: values.length - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(values.length - 1, target));
    onChange(values[next]);
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>("button")
      [next]?.focus();
  }

  return (
    <div className="clock-column">
      <span id={id}>{label}</span>
      <div role="listbox" aria-labelledby={id} className="clock-options">
        {values.map((option, index) => (
          <button
            key={option}
            type="button"
            role="option"
            aria-selected={option === value}
            tabIndex={option === value ? 0 : -1}
            onClick={() => onChange(option)}
            onKeyDown={(event) => move(event, index)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TimePicker({
  value,
  onChange,
  lang,
  label,
  invalid,
}: {
  value: string;
  onChange: (time: string) => void;
  lang: Lang;
  label: string;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState("09");
  const [minute, setMinute] = useState("00");
  const panel = useRef<HTMLDivElement>(null);
  const clock = hour + ":" + minute;

  function toggle(nextOpen: boolean) {
    if (nextOpen) {
      const [currentHour, currentMinute] = value.split(":");
      setHour(hours.includes(currentHour) ? currentHour : "09");
      setMinute(minutes.includes(currentMinute) ? currentMinute : "00");
    }
    setOpen(nextOpen);
  }

  return (
    <div className="select-field temporal-field">
      <label>{label}</label>
      <Popover.Root open={open} onOpenChange={toggle}>
        <Popover.Trigger
          className="select-trigger temporal-trigger"
          aria-label={label + (value ? " " + value : "")}
          aria-invalid={invalid}
          data-value-present={Boolean(value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              toggle(true);
            }
          }}
        >
          <span>
            {value || (lang === "ms" ? "Pilih masa" : "Choose a time")}
          </span>
          <span className="temporal-icon">
            <Clock3 size={17} aria-hidden="true" />
          </span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className="select-pop temporal-pop clock-pop"
            aria-label={label}
            ref={panel}
            align="start"
            sideOffset={6}
            collisionPadding={12}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              const selected =
                panel.current?.querySelectorAll<HTMLButtonElement>(
                  '[aria-selected="true"]',
                );
              selected?.forEach((button) => {
                const list = button.parentElement;
                if (list)
                  list.scrollTop =
                    button.offsetTop -
                    list.clientHeight / 2 +
                    button.offsetHeight / 2;
              });
              selected?.[0]?.focus({ preventScroll: true });
            }}
          >
            <div className="clock-summary">
              <span>{lang === "ms" ? "Format 24 jam" : "24-hour time"}</span>
              <strong aria-live="polite">{clock}</strong>
            </div>
            <div className="clock-columns">
              <TimeColumn
                label={lang === "ms" ? "Jam" : "Hour"}
                values={hours}
                value={hour}
                onChange={setHour}
              />
              <TimeColumn
                label={lang === "ms" ? "Minit" : "Minute"}
                values={minutes}
                value={minute}
                onChange={setMinute}
              />
            </div>
            <div className="temporal-footer clock-footer">
              <button
                type="button"
                className="temporal-link"
                onClick={() => setOpen(false)}
              >
                {lang === "ms" ? "Batal" : "Cancel"}
              </button>
              <button
                type="button"
                className="temporal-apply"
                onClick={() => {
                  onChange(clock);
                  setOpen(false);
                }}
              >
                <Check size={16} aria-hidden="true" />
                {lang === "ms" ? "Tetapkan masa" : "Set time"}
              </button>
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
