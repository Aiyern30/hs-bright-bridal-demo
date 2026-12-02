import { staffLinks } from "./staff";
import { BASE_PATH } from "./hosting";
import { articles, b, collections, gowns, packages, local } from "./content";

export const pages = {
  "/": [
    b(
      "HS BRIGHT Bridal | Bridal Gown Rental in Sentul, Kuala Lumpur",
      "HS BRIGHT Bridal | Sewa Baju Pengantin di Sentul, Kuala Lumpur",
    ),
    b(
      "Explore Nikah and Sanding attire, bridal gown rental and made-to-measure at HS BRIGHT in Sentul Point, Kuala Lumpur.",
      "Terokai busana Nikah dan Sanding, sewa gaun pengantin dan tempahan mengikut ukuran di HS BRIGHT, Sentul Point, Kuala Lumpur.",
    ),
  ],
  "/collections": [
    b("Bridal Collections", "Koleksi Pengantin"),
    b(
      "Explore Nikah, Sanding, gowns, traditional Malay attire, groom looks and bridal accessories.",
      "Terokai busana Nikah, Sanding, gaun, busana tradisional Melayu, busana lelaki dan aksesori pengantin.",
    ),
  ],
  "/gowns": [
    b("Bridal Gown Catalogue", "Katalog Gaun Pengantin"),
    b(
      "Browse bridal styling concepts by event, colour, silhouette and service.",
      "Lihat konsep busana pengantin mengikut majlis, warna, potongan dan perkhidmatan.",
    ),
  ],
  "/bridal-rental": [
    b(
      "Bridal Gown Rental in Kuala Lumpur",
      "Sewa Baju Pengantin di Kuala Lumpur",
    ),
    b(
      "Explore rental attire for Nikah, Sanding and your wedding reception at HS BRIGHT in Sentul.",
      "Terokai sewaan baju nikah, sanding dan resepsi di HS BRIGHT, Sentul.",
    ),
  ],
  "/made-to-measure": [
    b("Made-to-Measure Bridal", "Busana Pengantin Tempahan Khas"),
    b(
      "Request a tailoring consultation for made-to-measure bridal attire in Sentul, Kuala Lumpur.",
      "Mohon konsultasi jahitan untuk busana pengantin mengikut ukuran di Sentul, Kuala Lumpur.",
    ),
  ],
  "/bridal-packages": [
    b("Bridal Packages", "Pakej Pengantin"),
    b(
      "Enquire about bridal rental packages for Nikah, Sanding and coordinated wedding attire.",
      "Tanya tentang pakej sewa baju nikah dan sanding serta padanan busana perkahwinan.",
    ),
  ],
  "/bridal-experience": [
    b("The HS BRIGHT Experience", "Pengalaman HS BRIGHT"),
    b(
      "Explore the bridal journey from your first appointment to your final selection.",
      "Kenali perjalanan pengantin daripada janji temu pertama hingga pilihan akhir.",
    ),
  ],
  "/our-process": [
    b("Our Bridal Fitting Process", "Proses Mencuba Busana"),
    b(
      "Find out what to prepare and what to discuss at a bridal fitting in Sentul.",
      "Ketahui persediaan dan perkara yang boleh dibincangkan semasa sesi mencuba busana di Sentul.",
    ),
  ],
  "/bridal-gallery": [
    b("Bridal Gallery", "Galeri Pengantin"),
    b(
      "See Nikah, Sanding, gown and accessory styling inspiration.",
      "Lihat inspirasi gaya Nikah, Sanding, gaun dan aksesori.",
    ),
  ],
  "/about-us": [
    b("Our Story", "Kisah Kami"),
    b(
      "Get to know HS BRIGHT Bridal, a gown rental and made-to-measure boutique in Sentul Point.",
      "Kenali HS BRIGHT Bridal, butik sewa gaun dan tempahan mengikut ukuran di Sentul Point.",
    ),
  ],
  "/book-appointment": [
    b("Book a Bridal Appointment", "Tempah Janji Temu Pengantin"),
    b(
      "Request a fitting or bridal consultation at HS BRIGHT in Sentul Point, Kuala Lumpur.",
      "Mohon sesi mencuba busana atau konsultasi pengantin di HS BRIGHT, Sentul Point, Kuala Lumpur.",
    ),
  ],
  "/contact": [
    b("Contact & Visit HS BRIGHT", "Hubungi & Lawati HS BRIGHT"),
    b(
      "Find the boutique at A2-25, Level 2, Sentul Point, Kuala Lumpur, and send a bridal enquiry.",
      "Cari butik di A2-25, Aras 2, Sentul Point, Kuala Lumpur dan hantar pertanyaan pengantin.",
    ),
  ],
  "/faq": [
    b("Frequently Asked Questions", "Soalan Lazim"),
    b(
      "Answers about bridal fittings, rental packages and visits to HS BRIGHT.",
      "Jawapan tentang sesi mencuba busana, pakej sewaan dan lawatan ke HS BRIGHT.",
    ),
  ],
  "/bridal-inspiration": [
    b("Bridal Inspiration", "Inspirasi Pengantin"),
    b(
      "Read about Malaysian bridal styling for Nikah, Sanding, traditional attire and more.",
      "Baca tentang gaya pengantin Malaysia untuk Nikah, Sanding, busana tradisional dan banyak lagi.",
    ),
  ],
  "/privacy-policy": [
    b("Demo Privacy Information", "Maklumat Privasi Demo"),
    b(
      "How this demonstration stores appointment requests, enquiries and profile information.",
      "Cara demonstrasi ini menyimpan permohonan janji temu, pertanyaan dan maklumat profil.",
    ),
  ],
  "/terms-of-use": [
    b("Demo Terms of Use", "Terma Penggunaan Demo"),
    b(
      "Scope of the HS BRIGHT bridal boutique website demonstration.",
      "Skop demonstrasi laman web butik pengantin HS BRIGHT.",
    ),
  ],
  "/rental-policy": [
    b("Rental Terms Enquiries", "Pertanyaan Terma Sewaan"),
    b(
      "Ask HS BRIGHT about current rental terms, payments, fittings and outfit returns.",
      "Tanya HS BRIGHT tentang terma sewaan, bayaran, sesi mencuba dan pemulangan busana.",
    ),
  ],
  "/about-this-demo": [
    b("About This Demo", "Tentang Demo Ini"),
    b(
      "Learn about the KinetiqIT bridal catalogue and fitting request demonstration.",
      "Ketahui tentang demonstrasi katalog pengantin dan permohonan sesi mencuba oleh KinetiqIT.",
    ),
  ],
  "/sitemap": [
    b("Sitemap", "Peta Laman"),
    b(
      "Find public collections, services and resources on the HS BRIGHT website.",
      "Cari halaman koleksi, perkhidmatan dan sumber HS BRIGHT.",
    ),
  ],
  "/search": [
    b("Search Bridal Designs", "Cari Rekaan Pengantin"),
    b(
      "Find collections and bridal designs by name or reference.",
      "Cari koleksi dan rekaan pengantin mengikut nama atau nombor rujukan.",
    ),
  ],
} as const;
export const account = [
  ["", "Profile overview", "Ringkasan profil"],
  ["appointments", "Appointments", "Janji temu"],
  ["saved-gowns", "Saved gowns", "Busana disimpan"],
  ["enquiries", "Enquiries", "Pertanyaan"],
  ["profile", "Profile", "Profil"],
] as const;
export const admin = [
  ["", "Overview", "Ringkasan"],
  ["collections", "Collections", "Koleksi"],
  ["gowns", "Gowns", "Busana"],
  ["packages", "Packages", "Pakej"],
  ["accessories", "Accessories", "Aksesori"],
  ["availability", "Availability", "Ketersediaan"],
  ["appointments", "Appointments", "Janji temu"],
  ["customers", "Customers", "Pelanggan"],
  ["enquiries", "Enquiries", "Pertanyaan"],
  ["promotions", "Promotions", "Promosi"],
  ["gallery", "Gallery", "Galeri"],
  ["reviews", "Reviews", "Ulasan"],
  ["settings", "Settings", "Tetapan"],
] as const;
export const routes = [
  ...Object.keys(pages),
  ...collections.map((c) => "/collections/" + c.id),
  ...gowns.map((c) => "/gowns/" + c.id),
  ...packages.map((c) => "/bridal-packages/" + c.id),
  ...articles.map((c) => "/bridal-inspiration/" + c.id),
  ...account.map(([id]) => "/account" + (id ? "/" + id : "")),
  ...admin.map(([id]) => "/admin" + (id ? "/" + id : "")),
  ...staffLinks.map(([id]) => "/staff" + (id ? "/" + id : "")),
  "/staff/login",
];
export function privateRoute(path: string) {
  return ["/admin", "/account", "/search", "/staff"].some(
    (root) => path === root || path.startsWith(root + "/"),
  );
}
export function parsePath(parts: string[] = []) {
  const lang = parts[0] === "ms" ? ("ms" as const) : ("en" as const);
  return {
    lang,
    path: "/" + (lang === "ms" ? parts.slice(1) : parts).join("/"),
  };
}
export function pageCopy(path: string) {
  const page = pages[path as keyof typeof pages];
  if (page) return { title: page[0], description: page[1] };
  const [, route, slug] = path.split("/");
  const collection =
    route === "collections" && collections.find((c) => c.id === slug);
  if (collection)
    return {
      title: collection.name,
      description: collection.text,
      image: collection.image,
    };
  const gown = route === "gowns" && gowns.find((c) => c.id === slug);
  if (gown)
    return {
      title: b(gown.name, gown.name),
      description: b(
        gown.name + " (" + gown.ref + ") · " + gown.description[0],
        gown.name + " (" + gown.ref + ") · " + local(gown.description, "ms"),
      ),
      image: gown.gallery[0],
    };
  const pack =
    route === "bridal-packages" && packages.find((c) => c.id === slug);
  if (pack)
    return { title: pack.name, description: pack.text, image: pack.image };
  const article =
    route === "bridal-inspiration" && articles.find((c) => c.id === slug);
  if (article)
    return {
      title: article.name,
      description: article.text,
      image: article.image,
    };
  if (path === "/staff/login") {
    return {
      title: b("Staff sign-in", "Log masuk kakitangan"),
      description: b(
        "Open the HS BRIGHT staff dashboard with a sample profile.",
        "Buka papan pemuka kakitangan HS BRIGHT dengan profil contoh.",
      ),
    };
  }
  if (route === "staff") {
    const entry = staffLinks.find(([id]) => id === (slug || ""));
    return {
      title:
        entry && slug
          ? b(entry[1] + " · Staff", entry[2] + " · Kakitangan")
          : b("Staff dashboard", "Papan pemuka kakitangan"),
      description: b(
        "HS BRIGHT bridal boutique staff workspace demo.",
        "Demo ruang kerja kakitangan butik pengantin HS BRIGHT.",
      ),
    };
  }
  const section = (route === "admin" ? admin : account).find(
    ([id]) => id === (slug || ""),
  );
  return {
    title: section
      ? b(
          section[1] +
            (route === "admin" ? " · Demo Admin" : " · Bridal Account"),
          section[2] +
            (route === "admin" ? " · Pentadbiran Demo" : " · Akaun Pengantin"),
        )
      : b("Page not found", "Halaman ini tidak ditemui"),
    description: b(
      "HS BRIGHT bridal boutique demonstration.",
      "Demonstrasi butik pengantin HS BRIGHT.",
    ),
  };
}
export const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    "",
  ) + BASE_PATH;
