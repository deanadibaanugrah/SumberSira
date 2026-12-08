// Ikon wahana dan alat sewa Sumber Sira. Satu sumber untuk web admin dan aplikasi Flutter:
// setelah mengubah file ini, jalankan `node scripts/ikon-wahana-ke-dart.mjs` supaya
// mobile/lib/widgets/ikon_wahana_data.dart ikut diperbarui.
//
// Semua ikon digambar di kanvas 24x24 dengan garis 1.75 dan ujung membulat, supaya satu gaya
// dengan ikon garis lain di aplikasi. Kunci lama di database (ring, ring-big, locker, atv, duck,
// flyingfox, train, carousel) tetap dipakai agar data yang sudah ada tidak perlu diubah.

export type ElemenIkon =
  | ["path", { d: string }]
  | ["circle", { cx: number; cy: number; r: number; isi?: boolean }]
  | ["rect", { x: number; y: number; width: number; height: number; rx?: number }]
  | ["ellipse", { cx: number; cy: number; rx: number; ry: number }];

export type GrupIkon = "air" | "wahana" | "fasilitas";

export type IkonWahana = {
  key: string;
  label: string;
  grup: GrupIkon;
  // Kata kunci untuk menebak ikon dari nama wahana (huruf kecil).
  kata: string[];
  // Kunci lama atau id wahana yang memakai ikon ini.
  alias?: string[];
  elemen: ElemenIkon[];
};

// pendek = label untuk layar sempit (HP).
export const GRUP_IKON: { key: GrupIkon; label: string; pendek: string }[] = [
  { key: "air", label: "Air & Renang", pendek: "Air" },
  { key: "wahana", label: "Wahana", pendek: "Wahana" },
  { key: "fasilitas", label: "Sewa & Fasilitas", pendek: "Fasilitas" },
];

const OMBAK = (y: number) => `M2.75 ${y} Q5 ${y - 1.5} 7.25 ${y} T11.75 ${y} T16.25 ${y} T20.75 ${y}`;

export const IKON_WAHANA: IkonWahana[] = [
  // ---------- Air & Renang ----------
  {
    key: "ring", label: "Ban", grup: "air",
    kata: ["ban kecil", "ban sedang", "ban renang", "ban"],
    alias: ["ban-kecil", "ban-sedang"],
    elemen: [
      ["circle", { cx: 12, cy: 12, r: 9 }],
      ["circle", { cx: 12, cy: 12, r: 4 }],
      ["path", { d: "M5.64 5.64L9.17 9.17M14.83 9.17L18.36 5.64M14.83 14.83L18.36 18.36M9.17 14.83L5.64 18.36" }],
    ],
  },
  {
    key: "ring-big", label: "Ban Besar", grup: "air",
    kata: ["ban besar", "ban jumbo", "ban tube"],
    alias: ["ban-besar"],
    elemen: [
      ["ellipse", { cx: 12, cy: 10.25, rx: 9.25, ry: 5.25 }],
      ["ellipse", { cx: 12, cy: 9.6, rx: 3.6, ry: 1.6 }],
      ["path", { d: "M2.75 10.25V12.5C2.75 15.4 6.9 17.75 12 17.75C17.1 17.75 21.25 15.4 21.25 12.5V10.25" }],
      ["path", { d: OMBAK(21) }],
    ],
  },
  {
    key: "pelampung", label: "Pelampung", grup: "air",
    kata: ["pelampung", "rompi", "life jacket", "lifejacket", "jaket"],
    elemen: [
      ["path", { d: "M9 3L5.6 5C5 5.35 4.75 5.8 4.75 6.4V19.25C4.75 20.2 5.55 21 6.5 21H10.75V10Z" }],
      ["path", { d: "M15 3L18.4 5C19 5.35 19.25 5.8 19.25 6.4V19.25C19.25 20.2 18.45 21 17.5 21H13.25V10Z" }],
      ["path", { d: "M9 3C10.2 4.6 13.8 4.6 15 3" }],
      ["path", { d: "M4.75 13.25H19.25M4.75 16.75H19.25" }],
    ],
  },
  {
    key: "snorkel", label: "Snorkel", grup: "air",
    kata: ["snorkel", "snorkeling", "masker", "kacamata renang", "selam", "diving"],
    elemen: [
      ["rect", { x: 2.75, y: 8.5, width: 12.5, height: 7.5, rx: 3 }],
      ["path", { d: "M7.4 16L9 13.9L10.6 16" }],
      ["path", { d: "M19.5 3.5V15C19.5 17.35 17.6 19.25 15.25 19.25H12.75" }],
      ["path", { d: "M18.25 3.5H20.75" }],
    ],
  },
  {
    key: "kamera-air", label: "Kamera Air", grup: "air",
    kata: ["kamera", "gopro", "foto bawah air", "underwater", "dokumentasi", "foto"],
    elemen: [
      ["rect", { x: 3, y: 6.75, width: 13.5, height: 9.5, rx: 2.25 }],
      ["circle", { cx: 9.75, cy: 11.5, r: 2.9 }],
      ["path", { d: "M6 6.75V5.25H9V6.75" }],
      ["path", { d: "M19.75 6.5C19.75 6.5 17.9 8.75 17.9 10A1.85 1.85 0 0 0 21.6 10C21.6 8.75 19.75 6.5 19.75 6.5Z" }],
      ["path", { d: OMBAK(20.25) }],
    ],
  },
  {
    key: "kolam", label: "Kolam", grup: "air",
    kata: ["kolam", "renang", "pool", "berenang"],
    elemen: [
      ["path", { d: "M9.25 14.5V5.75A2.5 2.5 0 0 0 4.25 5.75V7" }],
      ["path", { d: "M17.25 14.5V5.75A2.5 2.5 0 0 1 22.25 5.75V7" }],
      ["path", { d: "M9.25 8.75H17.25M9.25 12H17.25" }],
      ["path", { d: OMBAK(17.5) }],
      ["path", { d: OMBAK(21) }],
    ],
  },
  {
    key: "duck", label: "Bebek Gayung", grup: "air",
    kata: ["bebek", "angsa", "gayung", "sepeda air", "swan"],
    alias: ["bebek-gayung", "bebek"],
    elemen: [
      ["ellipse", { cx: 9.2, cy: 13.9, rx: 6.4, ry: 4.1 }],
      ["path", { d: "M3.2 11.6L1.3 9.9L4.1 10.4" }],
      ["circle", { cx: 16.1, cy: 8.1, r: 3.05 }],
      ["path", { d: "M18.8 7.7L21.6 9L18.6 10.2" }],
      ["circle", { cx: 16.8, cy: 7.5, r: 0.55, isi: true }],
      ["path", { d: "M5.45 13.9A3.4 3.4 0 0 1 11.75 15.55" }],
      ["path", { d: "M2.2 20.2H11.8M13.4 20.2H21.8" }],
    ],
  },
  {
    key: "perahu", label: "Perahu", grup: "air",
    kata: ["perahu", "kano", "kayak", "sampan", "rakit", "boat", "kapal"],
    elemen: [
      ["path", { d: "M2.75 13.75H21.25L18.6 17.6C18.2 18.2 17.55 18.5 16.85 18.5H7.15C6.45 18.5 5.8 18.2 5.4 17.6Z" }],
      ["path", { d: "M12 13.75V2.75" }],
      ["path", { d: "M12 3.75L18.25 11.25H12M12 5.5L7 11.25H12" }],
      ["path", { d: OMBAK(21.25) }],
    ],
  },

  // ---------- Wahana ----------
  {
    key: "train", label: "Kereta", grup: "wahana",
    kata: ["kereta", "odong", "mini train", "train", "lokomotif"],
    alias: ["kereta-sawah", "kereta"],
    elemen: [
      ["path", { d: "M2.75 17V11H6V6.5H11.5V17Z" }],
      ["path", { d: "M4.25 11V8.25M3.5 8.25H5" }],
      ["rect", { x: 13.5, y: 9.5, width: 7.75, height: 7.5, rx: 1.25 }],
      ["path", { d: "M13.5 12.75H21.25M11.5 15H13.5" }],
      ["circle", { cx: 5.25, cy: 19.25, r: 1.5 }],
      ["circle", { cx: 9.25, cy: 19.25, r: 1.5 }],
      ["circle", { cx: 15.5, cy: 19.25, r: 1.5 }],
      ["circle", { cx: 19.25, cy: 19.25, r: 1.5 }],
    ],
  },
  {
    key: "carousel", label: "Komedi Putar", grup: "wahana",
    kata: ["komedi putar", "komedi", "carousel", "korsel", "kuda putar"],
    alias: ["komedi-putar"],
    elemen: [
      ["path", { d: "M12 1.75V3.5" }],
      ["path", { d: "M3.25 8.5L12 3.5L20.75 8.5Z" }],
      ["path", { d: "M3.25 8.5Q4.71 10.25 6.17 8.5T9.08 8.5T12 8.5T14.92 8.5T17.83 8.5T20.75 8.5" }],
      ["path", { d: "M6.5 10V17.5M12 10V17.5M17.5 10V17.5" }],
      ["path", { d: "M5 14H8M10.5 12.5H13.5M16 14H19" }],
      ["path", { d: "M2.75 17.5H21.25M3.75 20.75H20.25M2.75 17.5L3.75 20.75M21.25 17.5L20.25 20.75" }],
    ],
  },
  {
    key: "flyingfox", label: "Flying Fox", grup: "wahana",
    kata: ["flying fox", "flyingfox", "zipline", "zip line", "luncur"],
    alias: ["flying-fox"],
    elemen: [
      ["path", { d: "M3 21V4M21 21V10.5M1.75 21H4.25M19.75 21H22.25" }],
      ["path", { d: "M3 4L21 10.5" }],
      ["path", { d: "M9.5 6.35L10.5 11.25L11.25 15.5L14.5 16.75L15 19.25" }],
      ["circle", { cx: 12.85, cy: 10.2, r: 1.4, isi: true }],
      ["path", { d: "M5 12.25H7.5M5.5 15.25H8" }],
    ],
  },
  {
    key: "atv", label: "ATV", grup: "wahana",
    kata: ["atv", "trail", "offroad", "off road"],
    elemen: [
      ["circle", { cx: 6.1, cy: 17.2, r: 3.35 }],
      ["circle", { cx: 17.9, cy: 17.2, r: 3.35 }],
      ["circle", { cx: 6.1, cy: 17.2, r: 1.05 }],
      ["circle", { cx: 17.9, cy: 17.2, r: 1.05 }],
      ["path", { d: "M4.2 12.3H9.6L11.6 14.1H14.2L16.1 12.3H19.7" }],
      ["path", { d: "M15.6 13.9L16.7 8.7M15.3 8.2H18.7" }],
      ["path", { d: "M7.4 10.6H10.9M3.6 10.6H5.6" }],
      ["path", { d: "M1.75 17.2A4.35 4.35 0 0 1 10.45 17.2" }],
      ["path", { d: "M13.55 17.2A4.35 4.35 0 0 1 22.25 17.2" }],
    ],
  },
  {
    key: "sepeda", label: "Sepeda", grup: "wahana",
    kata: ["sepeda", "bike", "onthel", "gowes", "bmx"],
    elemen: [
      ["circle", { cx: 5.75, cy: 16, r: 3.75 }],
      ["circle", { cx: 18.25, cy: 16, r: 3.75 }],
      ["path", { d: "M5.75 16L9.25 9.5L11 16Z" }],
      ["path", { d: "M9.25 9.5H16M11 16L16 9.5L18.25 16" }],
      ["path", { d: "M9.25 9.5L8.75 7.25M7.5 7.25H10.25" }],
      ["path", { d: "M16 9.5L16.6 6.75H14.9" }],
    ],
  },
  {
    key: "ayunan", label: "Ayunan", grup: "wahana",
    kata: ["ayunan", "ayun", "swing"],
    elemen: [
      ["path", { d: "M3.5 21L7 3.5H17L20.5 21" }],
      ["path", { d: "M9.5 3.5V15.25M14.5 3.5V15.25" }],
      ["path", { d: "M8.25 15.25H15.75" }],
    ],
  },
  {
    key: "panahan", label: "Panahan", grup: "wahana",
    kata: ["panahan", "panah", "archery", "memanah"],
    elemen: [
      ["circle", { cx: 10.5, cy: 13.5, r: 7.75 }],
      ["circle", { cx: 10.5, cy: 13.5, r: 4.5 }],
      ["circle", { cx: 10.5, cy: 13.5, r: 1.25, isi: true }],
      ["path", { d: "M10.5 13.5L20.5 3.5" }],
      ["path", { d: "M18.25 3.25L18.5 5.5L20.75 5.75" }],
    ],
  },

  // ---------- Sewa & Fasilitas ----------
  {
    key: "locker", label: "Loker", grup: "fasilitas",
    kata: ["loker", "locker", "lemari", "penitipan", "titip"],
    alias: ["loker"],
    elemen: [
      ["rect", { x: 5, y: 2.5, width: 14, height: 19, rx: 2.4 }],
      ["path", { d: "M5 8.8H19M5 14.9H19M10.3 5.7H13.7M10.3 11.8H13.7M10.3 18H13.7" }],
    ],
  },
  {
    key: "handuk", label: "Handuk", grup: "fasilitas",
    kata: ["handuk", "towel"],
    elemen: [
      ["path", { d: "M3.5 5H20.5M3.5 3.75V6.25M20.5 3.75V6.25" }],
      ["path", { d: "M6.5 5V18A1 1 0 0 0 7.5 19H14.5A1 1 0 0 0 15.5 18V5" }],
      ["path", { d: "M15.5 5H17.75V14.5H15.5" }],
      ["path", { d: "M6.5 15.25H15.5M8.5 19V21M11 19V21M13.5 19V21" }],
    ],
  },
  {
    key: "tikar", label: "Tikar", grup: "fasilitas",
    kata: ["tikar", "karpet", "alas duduk", "piknik"],
    elemen: [
      ["circle", { cx: 6.75, cy: 8.25, r: 3.75 }],
      ["path", { d: "M6.75 6.75A1.5 1.5 0 1 1 5.25 8.25" }],
      ["path", { d: "M6.75 4.5H18.5A1.5 3.75 0 0 1 18.5 12H6.75" }],
      ["path", { d: "M6.75 12L3.25 20.25H21.25L18.5 12" }],
      ["path", { d: "M5 16.25H19.75" }],
    ],
  },
  {
    key: "gazebo", label: "Gazebo", grup: "fasilitas",
    kata: ["gazebo", "saung", "pendopo", "joglo", "pondok"],
    elemen: [
      ["path", { d: "M12 2.25V3.75" }],
      ["path", { d: "M2.75 9.5L12 3.75L21.25 9.5Z" }],
      ["path", { d: "M5.25 9.5V20.25M18.75 9.5V20.25" }],
      ["path", { d: "M5.25 15.5H18.75M3.25 20.25H20.75" }],
    ],
  },
  {
    key: "payung", label: "Payung", grup: "fasilitas",
    kata: ["payung", "umbrella", "teduh"],
    elemen: [
      ["path", { d: "M12 3C16.97 3 21 6.58 21 11H3C3 6.58 7.03 3 12 3Z" }],
      ["path", { d: "M12 3C10.1 4.9 9.25 7.75 9.5 11M12 3C13.9 4.9 14.75 7.75 14.5 11" }],
      ["path", { d: "M12 2V3M12 11V21M7.5 21H16.5" }],
    ],
  },
  {
    key: "tenda", label: "Tenda", grup: "fasilitas",
    kata: ["tenda", "camping", "kemah", "berkemah"],
    elemen: [
      ["path", { d: "M10.75 2.75L12 4.75L13.25 2.75" }],
      ["path", { d: "M12 4.75L3.75 20M12 4.75L20.25 20" }],
      ["path", { d: "M9.25 20L12 14L14.75 20" }],
      ["path", { d: "M1.75 20H22.25" }],
    ],
  },
  {
    key: "bilas", label: "Kamar Bilas", grup: "fasilitas",
    kata: ["bilas", "kamar mandi", "mandi", "shower", "toilet", "wc"],
    elemen: [
      ["path", { d: "M5.25 21V6.5C5.25 4.57 6.82 3 8.75 3H11C12.93 3 14.5 4.57 14.5 6.5V7.25" }],
      ["path", { d: "M11 7.25H18L16.75 9.75H12.25Z" }],
      ["path", { d: "M12.25 12.75L11.75 14.75M14.5 12.75V15M16.75 12.75L17.25 14.75M13 17.25L12.75 18.5M16 17.25L16.25 18.5" }],
    ],
  },
  {
    key: "parkir", label: "Parkir", grup: "fasilitas",
    kata: ["parkir", "parking"],
    elemen: [
      ["rect", { x: 3.5, y: 3.5, width: 17, height: 17, rx: 3.5 }],
      ["path", { d: "M9.75 16.5V7.5H13.25C14.91 7.5 16.25 8.84 16.25 10.5C16.25 12.16 14.91 13.5 13.25 13.5H9.75" }],
    ],
  },
  {
    key: "tiket", label: "Lainnya", grup: "fasilitas",
    kata: ["tiket", "lainnya"],
    elemen: [
      ["path", { d: "M4.5 5H19.5A1.75 1.75 0 0 1 21.25 6.75V9A2.5 2.5 0 0 0 21.25 14V17.25A1.75 1.75 0 0 1 19.5 19H4.5A1.75 1.75 0 0 1 2.75 17.25V14A2.5 2.5 0 0 0 2.75 9V6.75A1.75 1.75 0 0 1 4.5 5Z" }],
      ["path", { d: "M9.25 7.75V8.75M9.25 11.5V12.5M9.25 15.25V16.25" }],
    ],
  },
];

const PER_KUNCI = new Map<string, IkonWahana>();
for (const ikon of IKON_WAHANA) {
  PER_KUNCI.set(ikon.key, ikon);
  for (const a of ikon.alias ?? []) if (!PER_KUNCI.has(a)) PER_KUNCI.set(a, ikon);
}

export const IKON_CADANGAN = PER_KUNCI.get("tiket")!;

const rapikan = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Saran ikon dari nama wahana, urut dari kata kunci yang paling panjang cocok
// (jadi "Sepeda Air" memilih bebek gayung, bukan sepeda). Kata kunci harus cocok per kata utuh.
export function saranIkon(nama: string, maks = 3): IkonWahana[] {
  const teks = ` ${rapikan(nama)} `;
  if (!teks.trim()) return [];
  const skor: { ikon: IkonWahana; panjang: number }[] = [];
  for (const ikon of IKON_WAHANA) {
    let terbaik = 0;
    for (const kata of ikon.kata) {
      const k = rapikan(kata);
      if (k && teks.includes(` ${k} `) && k.length > terbaik) terbaik = k.length;
    }
    if (terbaik > 0) skor.push({ ikon, panjang: terbaik });
  }
  return skor.sort((a, b) => b.panjang - a.panjang).slice(0, maks).map((s) => s.ikon);
}

// Cari ikon dari kunci tersimpan, id wahana, atau nama. Null bila tidak ada yang cocok.
export function cariIkon(nilai: string | null | undefined): IkonWahana | null {
  const kunci = (nilai ?? "").trim().toLowerCase();
  if (!kunci) return null;
  return PER_KUNCI.get(kunci) ?? saranIkon(kunci.replace(/-/g, " "), 1)[0] ?? null;
}

// Markup SVG lengkap satu ikon (warna hitam), dipakai generator Dart dan halaman pratinjau.
export function keSvg(ikon: IkonWahana): string {
  const isi = ikon.elemen.map(([tag, a]) => {
    if (tag === "circle") {
      const { isi: penuh, ...atribut } = a;
      return `<circle cx="${atribut.cx}" cy="${atribut.cy}" r="${atribut.r}"${penuh ? ' fill="#000" stroke="none"' : ""}/>`;
    }
    const atribut = Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(" ");
    return `<${tag} ${atribut}/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${isi}</svg>`;
}
