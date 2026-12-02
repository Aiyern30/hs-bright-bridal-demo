import { b, image, type Copy } from "./content";

export const demoDay = "2026-12-02";
export const staffNav = [
  {
    group: b("Workspace", "Ruang kerja"),
    links: [
      ["", "Overview", "Ringkasan"],
      ["appointments", "Appointments", "Janji temu"],
      ["clients", "Clients", "Pelanggan"],
      ["enquiries", "Enquiries", "Pertanyaan"],
    ],
  },
  {
    group: b("Boutique", "Butik"),
    links: [
      ["orders", "Orders & fittings", "Tempahan & sesi mencuba"],
      ["inventory", "Inventory", "Inventori"],
      ["tasks", "Tasks", "Tugasan"],
    ],
  },
  {
    group: b("Management", "Pengurusan"),
    links: [
      ["team", "Staff directory", "Direktori kakitangan"],
      ["reports", "Reports", "Laporan"],
      ["settings", "Settings", "Tetapan"],
    ],
  },
] as const;

export const staffLinks = staffNav.flatMap(({ links }) =>
  Array.from(links as readonly (readonly [string, string, string])[]),
);

const staffModuleIds = [
  "appointments",
  "clients",
  "enquiries",
  "orders",
  "inventory",
  "tasks",
  "team",
] as const;
export type StaffModule = (typeof staffModuleIds)[number];
export const isStaffModule = (slug: string): slug is StaffModule =>
  staffModuleIds.some((id) => id === slug);

export const statusCopy = {
  Confirmed: b("Confirmed", "Disahkan"),
  Pending: b("Pending", "Menunggu"),
  Completed: b("Completed", "Selesai"),
  Cancelled: b("Cancelled", "Dibatalkan"),
  New: b("New", "Baharu"),
  FollowUp: b("Follow up", "Susulan"),
  Closed: b("Closed", "Ditutup"),
  Quoted: b("Quoted", "Sebut harga"),
  Fitting: b("In fitting", "Sesi mencuba"),
  Ready: b("Ready", "Sedia"),
  Collected: b("Collected", "Diambil"),
  Available: b("Available", "Tersedia"),
  Reserved: b("Reserved", "Ditempah"),
  Maintenance: b("Maintenance", "Penyelenggaraan"),
  ToDo: b("To do", "Belum bermula"),
  InProgress: b("In progress", "Sedang berjalan"),
  Active: b("Active", "Aktif"),
  Away: b("Away", "Tiada di butik"),
  Inactive: b("Inactive", "Tidak aktif"),
} satisfies Record<string, Copy>;
export type StaffStatus = keyof typeof statusCopy;

export const fieldCopy = {
  name: b("Name", "Nama"),
  detail: b("Details", "Butiran"),
  date: b("Date", "Tarikh"),
  time: b("Time", "Masa"),
  owner: b("Assigned to", "Ditugaskan kepada"),
  contact: b("Email", "E-mel"),
  phone: b("Phone", "Telefon"),
  category: b("Type", "Jenis"),
  amount: b("Amount (RM)", "Jumlah (RM)"),
  notes: b("Notes", "Nota"),
} satisfies Record<string, Copy>;
export type StaffField = keyof typeof fieldCopy;
export type StaffRecord = {
  id: string;
  status: StaffStatus;
  photo?: string;
} & Partial<Record<StaffField, string>> & { name: string };
type StaffConfig = {
  description: Copy;
  singular: Copy;
  prefix: string;
  columns: StaffField[];
  fields: StaffField[];
  statuses: StaffStatus[];
};
export const staffModules: Record<StaffModule, StaffConfig> = {
  appointments: {
    description: b(
      "Coordinate consultations, fittings and collection appointments.",
      "Selaraskan konsultasi, sesi mencuba dan janji temu pengambilan.",
    ),
    singular: b("appointment", "janji temu"),
    prefix: "APT",
    columns: ["name", "detail", "date", "time", "owner"],
    fields: ["name", "detail", "date", "time", "owner", "contact", "notes"],
    statuses: ["Pending", "Confirmed", "Completed", "Cancelled"],
  },
  clients: {
    description: b(
      "Keep client contacts, event dates and fitting notes together.",
      "Simpan butiran pelanggan, tarikh majlis dan nota padanan di satu tempat.",
    ),
    singular: b("client", "pelanggan"),
    prefix: "CL",
    columns: ["name", "contact", "category", "date"],
    fields: ["name", "contact", "phone", "category", "date", "notes"],
    statuses: ["Active", "FollowUp", "Closed"],
  },
  enquiries: {
    description: b(
      "Track new requests and the follow-ups each client is waiting for.",
      "Jejaki pertanyaan baharu dan tindakan susulan yang ditunggu pelanggan.",
    ),
    singular: b("enquiry", "pertanyaan"),
    prefix: "ENQ",
    columns: ["name", "detail", "category", "owner"],
    fields: ["name", "detail", "category", "owner", "contact", "notes"],
    statuses: ["New", "FollowUp", "Closed"],
  },
  orders: {
    description: b(
      "Follow bridal orders from quotation through the final fitting to collection.",
      "Jejaki tempahan daripada sebut harga hingga padanan akhir dan pengambilan.",
    ),
    singular: b("order", "tempahan"),
    prefix: "ORD",
    columns: ["name", "detail", "date", "amount"],
    fields: ["name", "detail", "date", "owner", "amount", "notes"],
    statuses: ["Quoted", "Fitting", "Ready", "Collected", "Cancelled"],
  },
  inventory: {
    description: b(
      "See which pieces are available, reserved or in maintenance.",
      "Lihat busana yang tersedia, ditempah atau sedang diselenggara.",
    ),
    singular: b("piece", "busana"),
    prefix: "INV",
    columns: ["name", "detail", "category"],
    fields: ["name", "detail", "category", "notes"],
    statuses: ["Available", "Reserved", "Maintenance"],
  },
  tasks: {
    description: b(
      "Assign boutique work and track what still needs attention.",
      "Agihkan kerja butik dan jejaki perkara yang masih perlu diselesaikan.",
    ),
    singular: b("task", "tugasan"),
    prefix: "TSK",
    columns: ["name", "owner", "date", "category"],
    fields: ["name", "owner", "date", "category", "notes"],
    statuses: ["ToDo", "InProgress", "Completed"],
  },
  team: {
    description: b(
      "Find staff roles, contact details and availability.",
      "Cari peranan, maklumat hubungan dan ketersediaan kakitangan.",
    ),
    singular: b("staff member", "kakitangan"),
    prefix: "STF",
    columns: ["name", "detail", "contact", "category"],
    fields: ["name", "detail", "contact", "phone", "category", "notes"],
    statuses: ["Active", "Away", "Inactive"],
  },
};

export type StaffData = {
  records: Record<StaffModule, StaffRecord[]>;
  settings: { name: string; compact: boolean };
  serials: Partial<Record<StaffModule, number>>;
};

export const staffSeed: StaffData = {
  settings: { name: "Aina Rahman", compact: false },
  serials: {},
  records: {
    appointments: [
      {
        id: "APT-018",
        name: "Nur Alya Hassan",
        detail: "Nikah consultation",
        date: demoDay,
        time: "10:00",
        owner: "Aina Rahman",
        status: "Confirmed",
      },
      {
        id: "APT-019",
        name: "Siti Amira Zain",
        detail: "First sanding fitting",
        date: demoDay,
        time: "11:30",
        owner: "Hana Ismail",
        status: "Confirmed",
      },
      {
        id: "APT-020",
        name: "Farah Nabilah",
        detail: "Made-to-measure consultation",
        date: demoDay,
        time: "14:00",
        owner: "Aina Rahman",
        status: "Pending",
      },
      {
        id: "APT-021",
        name: "Izzati Omar",
        detail: "Final fitting",
        date: demoDay,
        time: "16:00",
        owner: "Maya Tan",
        status: "Confirmed",
      },
      {
        id: "APT-022",
        name: "Nadia Azman",
        detail: "Gown collection",
        date: "2026-12-03",
        time: "13:00",
        owner: "Hana Ismail",
        status: "Confirmed",
      },
      {
        id: "APT-023",
        name: "Dina Lim",
        detail: "Bridal rental consultation",
        date: "2026-12-05",
        time: "10:30",
        owner: "Aina Rahman",
        status: "Pending",
      },
    ],
    clients: [
      {
        id: "CL-041",
        name: "Nur Alya Hassan",
        contact: "alya@example.test",
        category: "Nikah",
        date: "2027-02-13",
        status: "Active",
      },
      {
        id: "CL-042",
        name: "Siti Amira Zain",
        contact: "amira@example.test",
        category: "Sanding",
        date: "2027-03-06",
        status: "Active",
      },
      {
        id: "CL-043",
        name: "Farah Nabilah",
        contact: "farah@example.test",
        category: "Made-to-measure",
        date: "2027-03-20",
        status: "FollowUp",
      },
      {
        id: "CL-044",
        name: "Izzati Omar",
        contact: "izzati@example.test",
        category: "Nikah & Sanding",
        date: "2026-12-12",
        status: "Active",
      },
    ],
    enquiries: [
      {
        id: "ENQ-075",
        name: "Sofia Karim",
        detail: "January nikah availability",
        category: "Website",
        contact: "sofia@example.test",
        owner: "Aina Rahman",
        status: "New",
      },
      {
        id: "ENQ-076",
        name: "Mira Chong",
        detail: "Sanding package details",
        category: "Instagram",
        contact: "mira@example.test",
        owner: "Hana Ismail",
        status: "New",
      },
      {
        id: "ENQ-077",
        name: "Dina Lim",
        detail: "Gown sizing and consultation",
        category: "Website",
        contact: "dina@example.test",
        owner: "Maya Tan",
        status: "FollowUp",
      },
    ],
    orders: [
      {
        id: "ORD-021",
        name: "Izzati Omar",
        detail: "Nikah gown and veil",
        date: "2026-12-05",
        amount: "1380",
        owner: "Maya Tan",
        status: "Fitting",
      },
      {
        id: "ORD-022",
        name: "Nadia Azman",
        detail: "Sanding rental",
        date: "2026-12-03",
        amount: "1680",
        owner: "Hana Ismail",
        status: "Ready",
      },
      {
        id: "ORD-023",
        name: "Siti Amira Zain",
        detail: "Made-to-measure reception gown",
        date: "2027-03-04",
        amount: "2400",
        owner: "Maya Tan",
        status: "Quoted",
      },
    ],
    inventory: [
      {
        id: "INV-031",
        name: "Seri Melur",
        detail: "Ivory lace · Size M",
        category: "Nikah",
        status: "Available",
        photo: image("nikah"),
      },
      {
        id: "INV-032",
        name: "Cahaya Sutera",
        detail: "Champagne · Size L",
        category: "Sanding",
        status: "Reserved",
        photo: image("sanding"),
      },
      {
        id: "INV-033",
        name: "Luna Lace",
        detail: "Off-white · Size S",
        category: "Bridal gown",
        status: "Maintenance",
        photo: image("gowns"),
      },
      {
        id: "INV-034",
        name: "Puteri Songket",
        detail: "Traditional ivory songket · Size M",
        category: "Traditional",
        status: "Available",
        photo: image("traditional"),
      },
    ],
    tasks: [
      {
        id: "TSK-042",
        name: "Prepare the Seri Melur fitting",
        owner: "Hana Ismail",
        date: demoDay,
        category: "High",
        status: "InProgress",
      },
      {
        id: "TSK-043",
        name: "Follow up on January availability",
        owner: "Aina Rahman",
        date: demoDay,
        category: "Normal",
        status: "ToDo",
      },
      {
        id: "TSK-044",
        name: "Check the Sanding collection kit",
        owner: "Maya Tan",
        date: "2026-12-03",
        category: "Normal",
        status: "ToDo",
      },
      {
        id: "TSK-045",
        name: "Confirm this week’s fitting room schedule",
        owner: "Aina Rahman",
        date: demoDay,
        category: "Normal",
        status: "Completed",
      },
    ],
    team: [
      {
        id: "STF-001",
        name: "Aina Rahman",
        detail: "Boutique manager",
        contact: "aina@example.test",
        category: "Management",
        status: "Active",
      },
      {
        id: "STF-002",
        name: "Hana Ismail",
        detail: "Bridal stylist",
        contact: "hana@example.test",
        category: "Fittings",
        status: "Active",
      },
      {
        id: "STF-003",
        name: "Maya Tan",
        detail: "Alterations coordinator",
        contact: "maya@example.test",
        category: "Atelier",
        status: "Active",
      },
      {
        id: "STF-004",
        name: "Adam Idris",
        detail: "Inventory coordinator",
        contact: "adam@example.test",
        category: "Operations",
        status: "Away",
      },
    ],
  },
};

export function dayPlus(date: string, days: number) {
  const day = new Date(date + "T00:00:00Z");
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

export function formatStaffDay(
  date: string,
  lang: "en" | "ms",
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
) {
  return new Intl.DateTimeFormat(lang === "ms" ? "ms-MY" : "en-MY", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
}
