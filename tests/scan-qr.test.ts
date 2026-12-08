import QRCode from "qrcode";
import { describe, expect, it } from "vitest";

import { bacaQrPiksel } from "@/lib/pembaca-qr";
import { kodeDariQr } from "@/lib/qr-tiket";

// Gambar QR ke piksel RGBA (skala per modul + quiet zone), seperti frame kamera yang menangkap layar HP.
function gambarQr(teks: string, opsi: { skala?: number; terbalik?: boolean } = {}) {
  const { skala = 6, terbalik = false } = opsi;
  const modul = QRCode.create(teks, { errorCorrectionLevel: "M" }).modules;
  const tepi = 4;
  const sisi = (modul.size + tepi * 2) * skala;
  const data = new Uint8ClampedArray(sisi * sisi * 4);
  for (let y = 0; y < sisi; y++) {
    for (let x = 0; x < sisi; x++) {
      const r = Math.floor(y / skala) - tepi;
      const c = Math.floor(x / skala) - tepi;
      const gelap = r >= 0 && c >= 0 && r < modul.size && c < modul.size && Boolean(modul.get(r, c));
      const nilai = gelap !== terbalik ? 20 : 240;
      const i = (y * sisi + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = nilai;
      data[i + 3] = 255;
    }
  }
  return { data, sisi };
}

describe("kodeDariQr", () => {
  it("merapikan kode polos dari QR e-tiket", () => {
    expect(kodeDariQr(" tk-1265\n")).toBe("TK-1265");
  });

  it("mengambil kode dari URL", () => {
    expect(kodeDariQr("https://sumbersira.github.io/tiket?code=tk-77")).toBe("TK-77");
    expect(kodeDariQr("https://contoh.id/e-tiket/TK-1043")).toBe("TK-1043");
  });

  it("mengembalikan string kosong untuk isi kosong", () => {
    expect(kodeDariQr("   ")).toBe("");
  });
});

describe("bacaQrPiksel (cadangan jsQR untuk browser tanpa BarcodeDetector)", () => {
  it("membaca QR e-tiket gelap di atas terang", () => {
    const { data, sisi } = gambarQr("TK-1265");
    expect(bacaQrPiksel(data, sisi, sisi)).toBe("TK-1265");
  });

  it("membaca QR dengan warna terbalik", () => {
    const { data, sisi } = gambarQr("TK-1043", { terbalik: true });
    expect(bacaQrPiksel(data, sisi, sisi)).toBe("TK-1043");
  });

  it("mengembalikan null bila frame tidak berisi QR", () => {
    const sisi = 120;
    const data = new Uint8ClampedArray(sisi * sisi * 4).fill(200);
    expect(bacaQrPiksel(data, sisi, sisi)).toBeNull();
  });
});
