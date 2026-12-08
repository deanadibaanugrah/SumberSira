// Pembaca QR cadangan berbasis jsQR untuk browser tanpa BarcodeDetector
// (Chrome/Edge di Windows dan Linux, Firefox, Safari desktop).
// Modul ini dimuat lewat import() hanya saat kamera dibuka, supaya tidak membebani halaman admin.
import jsQR from "jsqr";

// Lebar maksimum frame yang dianalisis. Cukup untuk QR e-tiket di layar HP, dan tetap ringan.
const LEBAR_MAKS = 640;

// Baca QR dari data piksel RGBA. Mengembalikan isi QR atau null bila tidak ada QR yang terbaca.
export function bacaQrPiksel(data: Uint8ClampedArray, lebar: number, tinggi: number): string | null {
  const hasil = jsQR(data, lebar, tinggi, { inversionAttempts: "attemptBoth" });
  return hasil?.data ? hasil.data : null;
}

// Buat fungsi pembaca untuk satu elemen video: tiap panggilan mengambil satu frame lalu mencoba membacanya.
export function buatPembacaVideo(): (video: HTMLVideoElement) => string | null {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  return (video) => {
    if (!ctx || !video.videoWidth || !video.videoHeight) return null;
    const skala = Math.min(1, LEBAR_MAKS / video.videoWidth);
    const lebar = Math.round(video.videoWidth * skala);
    const tinggi = Math.round(video.videoHeight * skala);
    if (canvas.width !== lebar) canvas.width = lebar;
    if (canvas.height !== tinggi) canvas.height = tinggi;
    ctx.drawImage(video, 0, 0, lebar, tinggi);
    return bacaQrPiksel(ctx.getImageData(0, 0, lebar, tinggi).data, lebar, tinggi);
  };
}
