export type Lang = "en" | "ms";
export type Copy = [string, string];
export const b = (en: string, ms: string): Copy => [en, ms];
export const local = (copy: Copy, lang: Lang) =>
  copy[lang === "ms" ? 1 : 0] || copy[0];
export const url = (path: string, lang: Lang) =>
  (lang === "ms" ? "/ms" : "") +
  (path === "/" ? "/" : path.replace(/\/$/, "") + "/");
export const image = (name: string) => "/images/" + name + ".webp";
export const MAP_QUERY =
  "HS Bright Bridal, A2-25 Sentul Point, Sentul, Kuala Lumpur, Malaysia";

export const settings = {
  name: "HS BRIGHT",
  tagline: b(
    "Bridal gown rental & made-to-measure",
    "Sewa busana pengantin & tempahan mengikut ukuran",
  ),
  locationLabel: "Sentul Point, Kuala Lumpur",
  address: "A2-25, Level 2, Sentul Point, Sentul, Kuala Lumpur, Malaysia",
  appointmentNotice: b(
    "Visits by appointment only",
    "Lawatan melalui janji temu sahaja",
  ),
  closedDays: [5],
  map:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(MAP_QUERY),
  mapQuery: MAP_QUERY,
  instagram: "https://www.instagram.com/hs_bright/",
  facebook: "https://www.facebook.com/HS.Bright.Bridal/",
  tiktok: "https://www.tiktok.com/@hs_bright",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  phone: "",
  email: "",
  reviewUrl: "",
  rating: "",
  reviewCount: "",
};

export const collections = [
  {
    id: "nikah",
    name: b("Nikah Collection", "Koleksi Nikah"),
    text: b(
      "Quiet elegance for the ceremony that starts it all. Discover modest silhouettes, soft veils and delicate detailing.",
      "Keanggunan yang sederhana untuk detik akad. Terokai siluet sopan, layah lembut dan perincian halus.",
    ),
    image: image("nikah"),
  },
  {
    id: "sanding",
    name: b("Sanding Collection", "Koleksi Sanding"),
    text: b(
      "Expressive silhouettes and intricate finishing for your moment on the pelamin.",
      "Siluet menyerlah dengan sentuhan terperinci untuk detik anda di pelamin.",
    ),
    image: image("sanding"),
  },
  {
    id: "bridal-gowns",
    name: b("Bridal Gowns", "Gaun Pengantin"),
    text: b(
      "From clean A-lines to sweeping trains, explore bridal silhouettes for the way you want to celebrate.",
      "Daripada potongan A yang ringkas hingga ekor gaun yang meleret, temui siluet untuk cara anda meraikan hari istimewa.",
    ),
    image: image("gowns"),
  },
  {
    id: "traditional-attire",
    name: b("Traditional Attire", "Busana Tradisional"),
    text: b(
      "Explore references rooted in Malay wedding dress, from songket textures to the lines of a baju kurung.",
      "Terokai inspirasi busana perkahwinan Melayu, daripada tekstur songket hingga potongan baju kurung.",
    ),
    image: image("traditional"),
  },
  {
    id: "groom",
    name: b("Groom Collection", "Koleksi Pengantin Lelaki"),
    text: b(
      "Explore baju Melayu and consider how the groom’s look can complement the bride’s attire.",
      "Terokai baju Melayu dan cara menyelaraskan busana pengantin lelaki dengan busana pengantin perempuan.",
    ),
    image: image("groom"),
  },
  {
    id: "accessories",
    name: b("Accessories & Crowns", "Aksesori & Mahkota"),
    text: b(
      "Finish your bridal look with considered details, from headpieces to soft veils.",
      "Lengkapkan penampilan anda dengan perincian pilihan, daripada hiasan kepala hingga layah lembut.",
    ),
    image: image("accessories"),
  },
  {
    id: "crowns",
    name: b("Crowns & Headpieces", "Mahkota & Hiasan Kepala"),
    text: b(
      "Explore headpiece inspiration and ask the boutique about finishing touches for your outfit.",
      "Cari inspirasi hiasan kepala dan tanya butik tentang aksesori pelengkap busana anda.",
    ),
    image: image("accessories"),
  },
];

export const styles = [
  "A-line",
  "Column",
  "Ball gown",
  "Baju kurung",
  "Baju Melayu",
  "Headpiece",
];
export const colours = ["Ivory", "Off-white", "Champagne", "Pearl"];
export const sizes = ["XS", "S", "M", "L", "XL", "Made-to-measure"];
export const sleeves = [
  "Long sleeve",
  "Lace sleeve",
  "Full coverage",
  "Not applicable",
];
export const services = ["Rental", "Made-to-measure"];
export const eventOptions = ["Nikah", "Sanding", "Reception", "Other"];

export type CatalogueItem = {
  id: string;
  name: string;
  ref: string;
  collection: string;
  event: string;
  colour: string;
  silhouette: string;
  sleeve: string;
  neckline: string;
  fabric: string;
  embellishment: string;
  sizes: string[];
  service: string;
  description: Copy;
  gallery: string[];
  availability: string;
  sample: boolean;
};
const samples = [
  ["Seri Melur", "nikah"],
  ["Cahaya Sutera", "sanding"],
  ["Luna Lace", "bridal-gowns"],
  ["Puteri Songket", "traditional-attire"],
  ["Putih Senja", "nikah"],
  ["Mutiara Emas", "sanding"],
  ["Aurora Veil", "bridal-gowns"],
  ["Seroja", "nikah"],
  ["Jelita Beadwork", "sanding"],
  ["Rania", "bridal-gowns"],
  ["Mekar", "traditional-attire"],
  ["Bunga Tanjung", "nikah"],
  ["Suri Kirana", "sanding"],
  ["Alya", "bridal-gowns"],
  ["Anyaman Seri", "traditional-attire"],
  ["Damai", "nikah"],
  ["Dahlia", "sanding"],
  ["Nadira", "bridal-gowns"],
  ["Klasik Purnama", "traditional-attire"],
  ["Lily Nikah", "nikah"],
  ["Seri Senandung", "sanding"],
  ["Pearl Reverie", "bridal-gowns"],
  ["Seri Bujang", "groom"],
  ["Putera Ivory", "groom"],
  ["Sampin Senja", "groom"],
  ["Layah Embun", "accessories"],
  ["Mutiara Veil", "accessories"],
  ["Orkid Pin", "accessories"],
  ["Tiara Melati", "crowns"],
  ["Mahkota Seroja", "crowns"],
  ["Cahaya Headpiece", "crowns"],
  ["Puteri Dayang", "traditional-attire"],
];
export const gowns: CatalogueItem[] = samples.map(([name, collection], i) => {
  const accessory = ["crowns", "accessories"].includes(collection);
  const traditional = ["nikah", "traditional-attire"].includes(collection);
  const menswear = collection === "groom";
  const palette =
    collection === "sanding"
      ? "Champagne"
      : accessory
        ? "Pearl"
        : i % 3
          ? "Ivory"
          : "Off-white";
  const silhouette = accessory
    ? "Headpiece"
    : menswear
      ? "Baju Melayu"
      : traditional
        ? i % 2
          ? "Baju kurung"
          : "A-line"
        : i % 2
          ? "Ball gown"
          : "A-line";
  const surface = collections.find((c) => c.id === collection)!;
  const detail = accessory
    ? "detail-train"
    : menswear
      ? ""
      : i % 2
        ? "detail-beading"
        : "detail-lace";
  const variantKeys: Record<string, string[]> = {
    nikah: ["nikah", "nikah-alt", "nikah-second"],
    sanding: ["sanding", "sanding-alt", "sanding-second"],
    "bridal-gowns": ["gowns", "gowns-alt", "gowns-second"],
  };
  const variants = variantKeys[collection];
  const series = samples
    .slice(0, i)
    .filter(([, category]) => category === collection).length;
  const variation = variants
    ? image(variants[series % variants.length])
    : surface.image;
  return {
    id: name.toLowerCase().replaceAll(" ", "-"),
    name,
    ref: "HSB-" + String(i + 1).padStart(3, "0"),
    collection,
    event:
      collection === "sanding"
        ? "Sanding"
        : collection === "bridal-gowns"
          ? "Reception"
          : "Nikah",
    colour: palette,
    silhouette,
    sleeve: accessory
      ? "Not applicable"
      : i % 2
        ? "Long sleeve"
        : "Lace sleeve",
    neckline: accessory ? "Not applicable" : i % 2 ? "High neck" : "Round neck",
    fabric: accessory
      ? "Satin"
      : traditional
        ? i % 2
          ? "Songket"
          : "Lace"
        : i % 2
          ? "Satin"
          : "Organza",
    embellishment: accessory ? "Pearls" : i % 2 ? "Beadwork" : "Embroidery",
    sizes: accessory
      ? []
      : [
          ["XS", "S"],
          ["M", "L"],
          ["L", "XL"],
        ][i % 3],
    service: i % 4 === 2 && !accessory ? "Made-to-measure" : "Rental",
    description: b(
      "A styling concept for the " +
        local(surface.name, "en").toLowerCase() +
        ". Ask the boutique about a similar look for your event.",
      "Konsep gaya untuk " +
        local(surface.name, "ms").toLowerCase() +
        ". Tanya pihak butik tentang pilihan yang serupa untuk majlis anda.",
    ),
    gallery: [variation, ...(detail ? [image(detail)] : [])],
    availability: "",
    sample: true,
  };
});

export const packages = [
  {
    id: "gold",
    name: b("Gold Package", "Pakej Gold"),
    text: b(
      "Ask about bridal rental for your ceremony and options for coordinating your look.",
      "Tanya tentang sewaan busana untuk majlis anda dan pilihan padanan.",
    ),
    price: "",
    inclusions: [] as Copy[],
    image: image("nikah"),
  },
  {
    id: "diamond",
    name: b("Diamond Package", "Pakej Diamond"),
    text: b(
      "Discuss outfit options if you are planning a Nikah and Sanding celebration.",
      "Bincangkan pilihan busana jika anda merancang majlis nikah dan sanding.",
    ),
    price: "",
    inclusions: [] as Copy[],
    image: image("sanding"),
  },
  {
    id: "custom",
    name: b("Custom Bridal Package", "Pakej Pengantin Tersuai"),
    text: b(
      "Share your events and preferences so the boutique can advise on an appropriate package.",
      "Kongsikan maklumat majlis dan cita rasa anda supaya butik dapat mencadangkan pakej yang sesuai.",
    ),
    price: "",
    inclusions: [] as Copy[],
    image: image("traditional"),
  },
];

export const slides = [
  {
    id: "nikah",
    label: b("The Nikah Collection", "Koleksi Nikah"),
    title: b(
      "A Beautiful Beginning\nStarts Here.",
      "Permulaan yang Indah\nBermula di Sini.",
    ),
    button: b("Explore Nikah Collection", "Terokai Koleksi Nikah"),
    href: "/collections/nikah",
    image: image("hero-nikah"),
  },
  {
    id: "sanding",
    label: b("The Sanding Collection", "Koleksi Sanding"),
    title: b(
      "Make Every Wedding\nMoment Unforgettable.",
      "Abadikan Setiap\nDetik Perkahwinan.",
    ),
    button: b("Explore Sanding Collection", "Terokai Koleksi Sanding"),
    href: "/collections/sanding",
    image: image("hero-sanding"),
  },
  {
    id: "tailoring",
    label: b("Made-to-Measure Bridal", "Busana Tempahan Khas"),
    title: b("Designed Around\nYour Dream.", "Direka Mengikut\nImpian Anda."),
    button: b("Discover Made-to-Measure", "Kenali Tempahan Khas"),
    href: "/made-to-measure",
    image: image("hero-tailor"),
  },
];

export const journey = [
  {
    title: b("Book Your Appointment", "Mohon Janji Temu"),
    text: b(
      "Share your wedding plans and preferred date for a visit.",
      "Kongsikan rancangan perkahwinan dan tarikh pilihan anda.",
    ),
    image: image("boutique"),
  },
  {
    title: b("Bridal Consultation", "Konsultasi Pengantin"),
    text: b(
      "Talk through your ceremony, style preferences and outfit needs.",
      "Bincangkan majlis, gaya pilihan dan keperluan busana anda.",
    ),
    image: image("detail-lace"),
  },
  {
    title: b("Personal Fitting", "Sesi Mencuba Busana"),
    text: b(
      "Explore shapes and details in person at the Sentul boutique.",
      "Lihat potongan dan perincian busana di butik Sentul.",
    ),
    image: image("fitting"),
  },
  {
    title: b("Final Selection", "Pilihan Akhir"),
    text: b(
      "Confirm your outfit and the next steps with the boutique.",
      "Sahkan pilihan busana dan langkah seterusnya dengan pihak butik.",
    ),
    image: image("detail-train"),
  },
];

export const articles = [
  {
    id: "modern-malay-nikah",
    name: b("A Modern Malay Nikah", "Nikah Melayu Moden"),
    text: b(
      "Start with the neck and sleeve coverage you prefer. A soft ivory ensemble can feel layered through lace, a sheer outer veil and a small orchid bouquet. Bring your inspiration to the fitting so you can compare proportions in person.",
      "Mulakan dengan pilihan litupan leher dan lengan. Busana gading lembut boleh diserikan dengan renda, lapisan layah nipis dan sejambak kecil orkid. Bawa inspirasi anda semasa sesi mencuba untuk menilai padanan secara langsung.",
    ),
    image: image("nikah"),
  },
  {
    id: "elegant-sanding-looks",
    name: b("Elegant Sanding Looks", "Gaya Sanding Anggun"),
    text: b(
      "Think about the scale and colour of your pelamin, and how the outfit will look when seated. Try a few poses during the fitting, especially if your look includes a longer train or ornate headpiece.",
      "Pertimbangkan saiz dan warna pelamin serta rupa busana ketika duduk. Cuba beberapa gaya semasa sesi mencuba, terutamanya jika busana anda berekor panjang atau mempunyai hiasan kepala yang sarat.",
    ),
    image: image("sanding"),
  },
  {
    id: "minimalist-bridal-styling",
    name: b("Minimalist Bridal Styling", "Gaya Pengantin Minimalis"),
    text: b(
      "Choose one detail to lead the look. A clean neckline, a soft veil or a pearl headpiece can each hold its own. Let the texture and fit of the dress do the rest.",
      "Pilih satu perincian sebagai fokus. Garis leher yang kemas, layah lembut atau hiasan kepala mutiara sudah cukup menyerlah. Serlahkan tekstur dan potongan busana.",
    ),
    image: image("accessories"),
  },
  {
    id: "traditional-wedding-attire",
    name: b("Traditional Wedding Attire", "Busana Perkahwinan Tradisional"),
    text: b(
      "If you are drawn to songket or baju kurung, consider what each garment contributes to the overall look. Compare fabric textures together if you are coordinating with your partner.",
      "Jika anda tertarik dengan songket atau baju kurung, fikirkan bagaimana setiap helai membentuk penampilan keseluruhan. Bandingkan tekstur fabrik jika anda mahu menyelaraskan busana dengan pasangan.",
    ),
    image: image("traditional"),
  },
  {
    id: "choosing-your-bridal-outfit",
    name: b("Choosing Your Bridal Outfit", "Memilih Busana Pengantin"),
    text: b(
      "Bring your event date, venue details, footwear and a few style references. During the consultation, ask about fit, confirmed availability, package inclusions and when you will need to return for any fitting.",
      "Bawa tarikh majlis, maklumat lokasi, kasut dan beberapa rujukan gaya. Semasa konsultasi, tanya tentang kesesuaian, ketersediaan, kandungan pakej dan tarikh sesi mencuba seterusnya.",
    ),
    image: image("gowns"),
  },
];

export const faqs = [
  [
    b("Do I need an appointment?", "Perlukah saya membuat janji temu?"),
    b(
      "Yes. Visits to the Sentul boutique are by appointment. Submit a preferred date and time for confirmation.",
      "Ya. Lawatan ke butik Sentul adalah melalui janji temu. Hantar pilihan tarikh dan masa untuk pengesahan.",
    ),
  ],
  [
    b(
      "Can I rent attire for Nikah and Sanding?",
      "Bolehkah saya menyewa busana Nikah dan Sanding?",
    ),
    b(
      "HS BRIGHT offers bridal rental for Nikah and Sanding. Ask about outfits for your event date.",
      "HS BRIGHT menawarkan sewaan busana Nikah dan Sanding. Tanya butik tentang pilihan untuk tarikh majlis anda.",
    ),
  ],
  [
    b("How much are the bridal packages?", "Berapakah harga pakej pengantin?"),
    b(
      "Enquire for current prices, inclusions and terms.",
      "Hubungi butik untuk mengetahui harga, kandungan pakej dan terma semasa.",
    ),
  ],
  [
    b(
      "Can I order made-to-measure attire?",
      "Bolehkah saya menempah busana mengikut ukuran?",
    ),
    b(
      "Yes. Request a consultation to discuss the look, your fitting needs and the timeline for your event.",
      "Ya. Mohon konsultasi untuk membincangkan gaya, keperluan sesi mencuba dan tempoh persediaan majlis.",
    ),
  ],
  [
    b("Can I book on Friday?", "Bolehkah saya datang pada hari Jumaat?"),
    b(
      "Friday is closed in the default schedule. Check the booking calendar for available request dates.",
      "Jumaat ialah hari tutup dalam jadual asal. Semak kalendar untuk tarikh permohonan lawatan.",
    ),
  ],
  [
    b(
      "Do the photos show current stock?",
      "Adakah foto menunjukkan stok semasa?",
    ),
    b(
      "Demo designs are labelled. Confirm actual designs, sizes and availability with the boutique.",
      "Rekaan demo dilabelkan. Sahkan rekaan sebenar, saiz dan ketersediaan dengan butik.",
    ),
  ],
];

export const gallery = [
  "nikah",
  "sanding",
  "gowns",
  "traditional",
  "groom",
  "accessories",
  "detail-lace",
  "fitting",
  "detail-train",
].map((key, i) => ({
  id: key,
  image: image(key),
  alt: [
    b("Ivory Nikah bridal styling", "Gaya pengantin Nikah warna gading"),
    b("Embroidered Sanding attire", "Busana sanding bersulam"),
    b("Bridal gown and veil", "Gaun pengantin dan layah"),
    b("Traditional Malay bridal attire", "Busana pengantin tradisional Melayu"),
    b("Groom in Baju Melayu", "Pengantin lelaki berbaju Melayu"),
    b("Pearl bridal headpiece", "Hiasan kepala pengantin bermutiara"),
    b("Close-up of bridal lace", "Perincian renda pengantin"),
    b("Bridal fitting concept", "Konsep sesi mencuba busana"),
    b("Bridal train and accessories", "Ekor gaun dan aksesori pengantin"),
  ][i],
}));
