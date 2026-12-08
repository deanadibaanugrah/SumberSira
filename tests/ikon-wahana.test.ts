// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { GRUP_IKON, IKON_WAHANA, cariIkon, keSvg, saranIkon } from "@/lib/ikon-wahana";
import { buatDart } from "../scripts/ikon-wahana-ke-dart.mjs";

// Daftar ikon wahana dipakai web admin dan aplikasi Flutter, jadi kunci lama di database
// harus tetap terbaca dan file Dart hasil generator harus selalu sama dengan daftar ini.
describe("daftar ikon wahana", () => {
  it("kunci unik, alias tidak bentrok, dan grupnya dikenal", () => {
    const kunci = IKON_WAHANA.map((i) => i.key);
    expect(new Set(kunci).size).toBe(kunci.length);
    const grup = new Set(GRUP_IKON.map((g) => g.key));
    for (const ikon of IKON_WAHANA) {
      expect(grup.has(ikon.grup)).toBe(true);
      for (const a of ikon.alias ?? []) expect(kunci).not.toContain(a);
    }
  });

  it("jalur memakai perintah SVG yang bisa dibaca versi Flutter", () => {
    for (const ikon of IKON_WAHANA) {
      for (const [tag, a] of ikon.elemen) {
        if (tag !== "path") continue;
        expect(a.d, ikon.key).toMatch(/^M[MLHVCQTAZ0-9. ]+$/);
        const angka = a.d.match(/\d*\.?\d+/g)!.map(Number);
        expect(Math.min(...angka), ikon.key).toBeGreaterThanOrEqual(0);
        expect(Math.max(...angka), ikon.key).toBeLessThanOrEqual(24);
      }
      expect(keSvg(ikon)).toMatch(/^<svg [^>]+viewBox="0 0 24 24"/);
    }
  });

  it("kunci dan id wahana yang sudah ada di database tetap terbaca", () => {
    const harapan: Record<string, string> = {
      "ring": "ring", "ban-kecil": "ring", "ring-big": "ring-big", "ban-besar": "ring-big",
      "locker": "locker", "loker": "locker", "atv": "atv", "duck": "duck", "bebek-gayung": "duck",
      "flyingfox": "flyingfox", "flying-fox": "flyingfox", "train": "train", "kereta-sawah": "train",
      "carousel": "carousel", "komedi-putar": "carousel", "sepeda": "sepeda",
    };
    for (const [nilai, key] of Object.entries(harapan)) expect(cariIkon(nilai)?.key, nilai).toBe(key);
    expect(cariIkon("paintball")).toBeNull();
    expect(cariIkon("")).toBeNull();
  });

  it("saran ikon dari nama wahana memakai kata kunci terpanjang", () => {
    expect(saranIkon("Sepeda")[0].key).toBe("sepeda");
    expect(saranIkon("Sepeda Air").map((i) => i.key)).toEqual(["duck", "sepeda"]);
    expect(saranIkon("Flying Fox Sungai")[0].key).toBe("flyingfox");
    expect(saranIkon("Sewa Ban Besar")[0].key).toBe("ring-big");
    expect(saranIkon("Banana")).toEqual([]);
  });

  it("file Dart untuk aplikasi Flutter sesuai dengan daftar ikon", () => {
    const isi = readFileSync(resolve("mobile/lib/widgets/ikon_wahana_data.dart"), "utf8").replace(/\r\n/g, "\n");
    expect(isi, "jalankan: node scripts/ikon-wahana-ke-dart.mjs").toBe(buatDart());
  });
});
