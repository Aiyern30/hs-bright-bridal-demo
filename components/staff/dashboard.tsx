"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckSquare2,
  ClipboardList,
  Inbox,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Settings,
  Shirt,
  Users,
  ContactRound,
} from "lucide-react";
import { b, local, url, type Lang } from "@/lib/content";
import { isStaffModule, staffLinks, staffModules, staffNav } from "@/lib/staff";
import { useStaffData } from "@/lib/staff-store";
import { Modal } from "../ui";
import {
  demoDateLabel,
  StaffOverview,
  StaffReports,
  StaffSettings,
} from "./overview";
import { initials, RecordsPage, say } from "./records";

const icons = {
  "": LayoutDashboard,
  appointments: CalendarDays,
  clients: Users,
  enquiries: Inbox,
  orders: ClipboardList,
  inventory: Shirt,
  tasks: CheckSquare2,
  team: ContactRound,
  reports: BarChart3,
  settings: Settings,
};

function StaffNav({
  slug,
  lang,
  onNavigate,
}: {
  slug: string;
  lang: Lang;
  onNavigate?: () => void;
}) {
  return (
    <nav
      className="staff-nav"
      aria-label={say(lang, "Staff navigation", "Navigasi kakitangan")}
    >
      {staffNav.map((section) => (
        <div key={section.group[0]} className="staff-nav-section">
          <p>{local(section.group, lang)}</p>
          {section.links.map(([id, en, ms]) => {
            const Icon = icons[id];
            return (
              <Link
                key={id}
                href={url(id ? "/staff/" + id : "/staff", lang)}
                onClick={onNavigate}
                aria-current={slug === id ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={1.7} />
                <span>{say(lang, en, ms)}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function StaffBrand({ lang }: { lang: Lang }) {
  return (
    <Link className="staff-brand" href={url("/staff", lang)}>
      <span className="staff-brand-mark" aria-hidden="true">
        HS
      </span>
      <span>
        <strong>HS BRIGHT</strong>
        <small>{say(lang, "Staff workspace", "Ruang kakitangan")}</small>
      </span>
    </Link>
  );
}

function StaffSearch({
  lang,
  open,
  setOpen,
}: {
  lang: Lang;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const title = say(
    lang,
    "Search staff workspace",
    "Cari dalam ruang kakitangan",
  );
  const [query, setQuery] = useState("");
  const { records } = useStaffData();
  const needle = query.trim().toLowerCase();
  const pages = staffLinks.flatMap(([slug, en, ms]) => {
    const title = say(lang, en, ms);
    return title.toLowerCase().includes(needle)
      ? [
          {
            title,
            slug,
            href: url(slug ? "/staff/" + slug : "/staff", lang),
            detail: "",
          },
        ]
      : [];
  });
  const matches = needle
    ? Object.entries(records).flatMap(([slug, rows]) => {
        const route = staffLinks.find(([id]) => id === slug);
        return rows
          .filter((row) =>
            [row.name, row.id, row.contact, row.detail].some((value) =>
              value?.toLowerCase().includes(needle),
            ),
          )
          .map((row) => ({
            title: row.name,
            slug,
            href:
              url("/staff/" + slug, lang) +
              "?record=" +
              encodeURIComponent(row.id),
            detail: route
              ? say(lang, route[1], route[2]) + " · " + row.id
              : row.id,
          }));
      })
    : [];
  const results = [...pages, ...matches].slice(0, 10);

  function change(value: boolean) {
    setOpen(value);
    if (!value) setQuery("");
  }

  return (
    <Modal
      open={open}
      onOpenChange={change}
      title={title}
      lang={lang}
      className="staff-dialog staff-search-dialog"
    >
      <div className="staff-input">
        <Search size={19} aria-hidden="true" />
        <input
          autoFocus
          aria-label={title}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={say(
            lang,
            "Search by page, name or reference",
            "Cari halaman, nama atau nombor rujukan",
          )}
        />
      </div>
      <div className="staff-search-results">
        {results.map(({ title, href, detail }) => (
          <Link key={href} href={href} onClick={() => change(false)}>
            <span>
              {title}
              {detail && <small>{detail}</small>}
            </span>
            <ArrowUpRight size={16} />
          </Link>
        ))}
        {results.length === 0 && (
          <p className="staff-panel-empty">
            {say(
              lang,
              "No matching pages or sample records.",
              "Tiada halaman atau rekod contoh yang sepadan.",
            )}
          </p>
        )}
      </div>
    </Modal>
  );
}

function StaffRecordRoute({ slug, lang }: { slug: string; lang: Lang }) {
  const params = useSearchParams();
  return (
    isStaffModule(slug) && (
      <RecordsPage
        module={slug}
        lang={lang}
        target={params.get("record") || undefined}
        create={params.get("new") === "1"}
      />
    )
  );
}

export function StaffDashboard({ slug, lang }: { slug: string; lang: Lang }) {
  const { settings } = useStaffData();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const moduleConfig = isStaffModule(slug) ? staffModules[slug] : null;
  const current = staffLinks.find(([id]) => id === slug);
  const path = slug ? "/staff/" + slug : "/staff";
  const title = slug
    ? say(
        lang,
        current?.[1] ?? "Staff dashboard",
        current?.[2] ?? "Papan pemuka kakitangan",
      )
    : say(lang, "Staff dashboard", "Papan pemuka kakitangan");
  const description =
    moduleConfig?.description ??
    (slug === "reports"
      ? b(
          "Review sample appointment activity and order totals.",
          "Semak aktiviti janji temu dan jumlah tempahan contoh.",
        )
      : slug === "settings"
        ? b(
            "Manage your display preferences and sample records.",
            "Urus pilihan paparan dan rekod contoh.",
          )
        : b(
            "Appointments, client requests and boutique operations.",
            "Janji temu, permintaan pelanggan dan operasi butik.",
          ));

  useEffect(() => {
    document.documentElement.lang = lang === "ms" ? "ms-MY" : "en-MY";
    const handle = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k" &&
        !document.querySelector('[role="dialog"]')
      ) {
        event.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [lang]);

  return (
    <div className="staff-shell" data-compact={settings.compact}>
      <a className="skip-link" href="#staff-main">
        {say(lang, "Skip to content", "Langkau ke kandungan")}
      </a>
      <aside className="staff-sidebar">
        <StaffBrand lang={lang} />
        <StaffNav slug={slug} lang={lang} />
        <div className="staff-sidebar-footer">
          <Link href={url("/", lang)}>
            {say(lang, "View boutique site", "Lihat laman butik")}
            <ArrowUpRight size={16} />
          </Link>
          <Link href={url("/admin", lang)}>
            {say(lang, "Website admin", "Pentadbir laman")}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </aside>
      <div className="staff-content">
        <header className="staff-top">
          <button
            className="staff-icon staff-mobile-menu"
            aria-label={say(
              lang,
              "Open staff navigation",
              "Buka navigasi kakitangan",
            )}
            onClick={() => setMenu(true)}
          >
            <Menu size={22} />
          </button>
          <button
            className="staff-top-search"
            onClick={() => setSearch(true)}
            aria-label={say(
              lang,
              "Search staff workspace",
              "Cari dalam ruang kakitangan",
            )}
          >
            <Search size={18} />
            <span>
              {say(lang, "Search workspace", "Cari dalam ruang kerja")}
            </span>
            <kbd>Ctrl / ⌘ K</kbd>
          </button>
          <span className="staff-demo-label">
            {say(lang, "Demo workspace", "Ruang kerja demo")}
          </span>
          <Link
            className="staff-language"
            href={url(path, lang === "ms" ? "en" : "ms")}
            lang={lang === "ms" ? "en" : "ms"}
            aria-label={lang === "ms" ? "English" : "Bahasa Malaysia"}
          >
            {lang === "ms" ? "EN" : "BM"}
          </Link>
          <Link
            className="staff-profile"
            href={url("/staff/settings", lang)}
            aria-label={say(
              lang,
              "Staff profile settings",
              "Tetapan profil kakitangan",
            )}
          >
            <span className="staff-avatar" aria-hidden="true">
              {initials(settings.name)}
            </span>
            <span>{settings.name}</span>
          </Link>
        </header>
        <main className="staff-main" id="staff-main">
          <header className="staff-page-header">
            <div>
              <h1>{title}</h1>
              <p>{local(description, lang)}</p>
            </div>
            <div className="staff-page-actions">
              {!slug && (
                <span className="staff-demo-date">
                  <CalendarDays size={16} />
                  {demoDateLabel(lang)}
                </span>
              )}
              {(moduleConfig || !slug) && (
                <Link
                  href={
                    url(moduleConfig ? path : "/staff/appointments", lang) +
                    "?new=1"
                  }
                  className="staff-button staff-button-primary"
                >
                  <Plus size={18} />
                  {say(lang, "New ", "Tambah ")}
                  {moduleConfig
                    ? local(moduleConfig.singular, lang)
                    : say(lang, "appointment", "janji temu")}
                </Link>
              )}
            </div>
          </header>
          {!slug && <StaffOverview lang={lang} />}
          {slug === "reports" && <StaffReports lang={lang} />}
          {slug === "settings" && <StaffSettings lang={lang} />}
          {isStaffModule(slug) && (
            <Suspense fallback={<RecordsPage module={slug} lang={lang} />}>
              <StaffRecordRoute key={slug} slug={slug} lang={lang} />
            </Suspense>
          )}
          <footer className="staff-footnote">
            {say(
              lang,
              "Sample workspace. Edits stay in this browser tab.",
              "Ruang kerja contoh. Suntingan kekal dalam tab pelayar ini.",
            )}
          </footer>
        </main>
      </div>
      <Modal
        open={menu}
        onOpenChange={setMenu}
        lang={lang}
        title={say(lang, "Staff workspace", "Ruang kakitangan")}
        className="staff-dialog staff-mobile-drawer"
      >
        <StaffNav slug={slug} lang={lang} onNavigate={() => setMenu(false)} />
        <Link
          className="staff-button staff-button-outline"
          href={url("/", lang)}
          onClick={() => setMenu(false)}
        >
          {say(lang, "View boutique site", "Lihat laman butik")}
          <ArrowUpRight size={16} />
        </Link>
      </Modal>
      <StaffSearch lang={lang} open={search} setOpen={setSearch} />
    </div>
  );
}
