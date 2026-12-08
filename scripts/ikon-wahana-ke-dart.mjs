// Membuat mobile/lib/widgets/ikon_wahana_data.dart dari src/lib/ikon-wahana.ts supaya
// aplikasi Flutter memakai ikon yang sama persis dengan web admin.
// Jalankan dari folder proyek setelah mengubah ikon:  node scripts/ikon-wahana-ke-dart.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { IKON_WAHANA } from "../src/lib/ikon-wahana.ts";

const LOKASI_DART = fileURLToPath(new URL("../mobile/lib/widgets/ikon_wahana_data.dart", import.meta.url));

const angka = (n) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const teks = (s) => `'${s.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
const daftarTeks = (xs) => `[${xs.map(teks).join(", ")}]`;

function elemenKeDart([tag, a]) {
  if (tag === "path") return `ElemenIkon.jalur(${teks(a.d)})`;
  if (tag === "circle") return `ElemenIkon.${a.isi ? "lingkaranPenuh" : "lingkaran"}([${[a.cx, a.cy, a.r].map(angka).join(", ")}])`;
  if (tag === "rect") return `ElemenIkon.kotak([${[a.x, a.y, a.width, a.height, a.rx ?? 0].map(angka).join(", ")}])`;
  if (tag === "ellipse") return `ElemenIkon.elips([${[a.cx, a.cy, a.rx, a.ry].map(angka).join(", ")}])`;
  throw new Error(`Elemen tidak dikenal: ${tag}`);
}

export function buatDart(daftar = IKON_WAHANA) {
  const isi = daftar.map((i) => [
    "  IkonWahana(",
    `    key: ${teks(i.key)},`,
    `    label: ${teks(i.label)},`,
    `    grup: ${teks(i.grup)},`,
    `    kata: ${daftarTeks(i.kata)},`,
    ...(i.alias?.length ? [`    alias: ${daftarTeks(i.alias)},`] : []),
    "    elemen: [",
    ...i.elemen.map((e) => `      ${elemenKeDart(e)},`),
    "    ],",
    "  ),",
  ].join("\n")).join("\n");

  return [
    "// File ini dibuat otomatis oleh scripts/ikon-wahana-ke-dart.mjs dari src/lib/ikon-wahana.ts.",
    "// Jangan diedit langsung: ubah file TypeScript-nya, lalu jalankan node scripts/ikon-wahana-ke-dart.mjs.",
    "",
    "import 'ikon_wahana.dart';",
    "",
    "const List<IkonWahana> daftarIkonWahana = [",
    isi,
    "];",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(LOKASI_DART, buatDart());
  console.log(`Ditulis: ${LOKASI_DART} (${IKON_WAHANA.length} ikon)`);
}
