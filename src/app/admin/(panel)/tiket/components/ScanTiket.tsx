import { Camera, CameraOff, LogIn, ScanLine, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";

import ProgressBar from "@/components/charts/ProgressBar";
import { Card, CardTitle, PrimaryButton } from "@/components/admin/ui";
import { kodeDariQr } from "@/lib/qr-tiket";
import type { useTiket } from "@/viewmodels/tiket-viewmodel";

// Warna batang kapasitas sesuai status keramaian.
const BAR: Record<string, string> = { Sepi: "bg-leaf", Sedang: "bg-leaf/30", Ramai: "bg-coral" };

// Jeda antar percobaan baca frame kamera (ms): cukup cepat untuk terasa instan, ringan untuk laptop.
const JEDA_SCAN = 150;

type DetektorBawaan = {
  new (o: { formats: string[] }): { detect: (s: ImageBitmapSource) => Promise<Array<{ rawValue: string }>> };
  getSupportedFormats?: () => Promise<string[]>;
};
type PembacaQr = (video: HTMLVideoElement) => Promise<string | null>;

// Pilih pembaca QR. BarcodeDetector bawaan hanya ada di sebagian browser (Chrome Android/macOS/ChromeOS),
// jadi Chrome/Edge di Windows, Firefox, dan Safari desktop memakai jsQR yang dimuat saat dibutuhkan.
async function siapkanPembaca(): Promise<PembacaQr> {
  const BD = (window as unknown as { BarcodeDetector?: DetektorBawaan }).BarcodeDetector;
  if (BD) {
    try {
      const format = await BD.getSupportedFormats?.();
      if (!format || format.includes("qr_code")) {
        const detector = new BD({ formats: ["qr_code"] });
        return async (video) => (await detector.detect(video))[0]?.rawValue ?? null;
      }
    } catch { /* lanjut ke jsQR */ }
  }
  const { buatPembacaVideo } = await import("@/lib/pembaca-qr");
  const baca = buatPembacaVideo();
  return async (video) => baca(video);
}

// Pesan galat kamera yang bisa ditindaklanjuti petugas loket.
function pesanGalatKamera(e: unknown): string {
  const nama = e instanceof DOMException ? e.name : "";
  if (nama === "NotAllowedError" || nama === "SecurityError") return "Izin kamera ditolak. Klik ikon gembok atau kamera di address bar, pilih Izinkan, lalu coba lagi. Kalau masih ditolak, nyalakan akses kamera di Windows: Settings > Privacy & security > Camera.";
  if (nama === "NotFoundError" || nama === "OverconstrainedError") return "Kamera tidak ditemukan di perangkat ini. Ketik kode tiket secara manual.";
  if (nama === "NotReadableError") return "Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi.";
  return "Gagal membuka kamera. Pastikan izin kamera diberikan, atau ketik kode tiket secara manual.";
}

type ScanTiketProps = {
  tiket: ReturnType<typeof useTiket>;
  kode: string;
  onKode: (value: string) => void;
  onScan: (e: FormEvent<HTMLFormElement>) => void;
  onScanCode: (code: string) => void;
  inputRef: RefObject<HTMLInputElement>;
  hasil: { ok: boolean; message: string } | null;
  sibuk?: boolean;
};

// Kartu scan tiket di pintu masuk: form kode tiket, scan kamera QR, pesan hasil scan, dan kapasitas terisi.
export default function ScanTiket({ tiket, kode, onKode, onScan, onScanCode, inputRef, hasil, sibuk = false }: ScanTiketProps) {
  const kapasitas = tiket.capacity; // dari server via /crowd; null sampai tiket/kapasitas tersedia
  const persen = tiket.percent; // persen kapasitas dari server; null bila kapasitas belum ada
  const label = tiket.label; // tingkat keramaian; null bila tidak ada data
  const siap = tiket.ready;
  const warna = BAR[label ?? "Sepi"];
  const siapKapasitas = siap && kapasitas != null;

  const [kamera, setKamera] = useState(false);
  const [kameraError, setKameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const jedaRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastCodeRef = useRef("");

  const stopKamera = () => {
    if (jedaRef.current != null) clearTimeout(jedaRef.current);
    jedaRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setKamera(false);
  };

  useEffect(() => () => stopKamera(), []);

  const mulaiKamera = async () => {
    setKameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setKameraError("Browser ini tidak mendukung akses kamera.");
      return;
    }
    let baca: PembacaQr;
    try {
      baca = await siapkanPembaca();
    } catch {
      setKameraError("Pembaca QR gagal dimuat. Periksa koneksi internet, atau ketik kode tiket secara manual.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      setKamera(true);
      // tunggu video element terpasang
      await new Promise((r) => setTimeout(r, 50));
      const video = videoRef.current;
      if (!video) throw new Error("Video tidak siap.");
      video.srcObject = stream;
      await video.play();
      const scanLoop = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          if (videoRef.current.readyState >= 2) {
            const raw = await baca(videoRef.current);
            const code = raw ? kodeDariQr(raw) : "";
            if (code && code !== lastCodeRef.current) {
              lastCodeRef.current = code;
              stopKamera();
              onScanCode(code);
              setTimeout(() => { lastCodeRef.current = ""; }, 2000);
              return;
            }
          }
        } catch { /* frame gagal dibaca, coba lagi */ }
        if (streamRef.current) jedaRef.current = setTimeout(scanLoop, JEDA_SCAN);
      };
      jedaRef.current = setTimeout(scanLoop, JEDA_SCAN);
    } catch (e) {
      stopKamera();
      setKameraError(pesanGalatKamera(e));
    }
  };

  return (
    <Card>
      <CardTitle sub="Ketik atau scan kode di e-tiket pengunjung, mis. TK-1043"
                 right={<span className="flex h-8 items-center gap-2 rounded-full bg-leaf/12 px-3 text-[13px] font-semibold text-forest">
                    <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-leaf opacity-60" /><span className="relative size-2 rounded-full bg-leaf" /></span>
                    Live
                  </span>}>
        Scan Tiket di Pintu Masuk
      </CardTitle>
      {/* Form scan kode tiket */}
      <form onSubmit={onScan} className="mt-5 flex flex-wrap gap-3">
        <label className="flex h-12 min-w-[240px] flex-1 items-center gap-3 rounded-full bg-paper px-5 focus-within:ring-2 focus-within:ring-leaf/30">
          <ScanLine size={18} className="shrink-0 text-forest" aria-hidden="true" />
          <span className="sr-only">Kode tiket</span>
          <input ref={inputRef} value={kode} onChange={(e) => onKode(e.target.value)} placeholder="TK-1043" autoComplete="off"
                 className="w-full bg-transparent font-mono text-[15px] uppercase tracking-wider outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-ink/40" />
        </label>
        <PrimaryButton type="submit" icon={LogIn} disabled={sibuk} aria-busy={sibuk}>{sibuk ? "Memeriksa..." : "Check-in"}</PrimaryButton>
        <button type="button" onClick={kamera ? stopKamera : mulaiKamera}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-ink/10 bg-white px-5 text-sm font-semibold text-ink hover:bg-paper">
          {kamera ? <CameraOff size={18} /> : <Camera size={18} />}
          {kamera ? "Tutup Kamera" : "Scan Kamera"}
        </button>
      </form>

      {kamera && (
        <div className="mt-4 overflow-hidden rounded-2xl bg-ink/95 p-3 animate-fade-up">
          <div className="relative mx-auto max-w-[420px] overflow-hidden rounded-xl">
            <video ref={videoRef} className="aspect-[4/3] w-full object-cover" playsInline muted />
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="size-48 rounded-2xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(23,35,33,0.35)]" />
            </div>
            <button type="button" onClick={stopKamera} aria-label="Tutup kamera"
                    className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-white/20 text-white hover:bg-white/30">
              <X size={18} />
            </button>
          </div>
          <p className="mt-3 text-center text-sm text-white/80">Arahkan QR e-tiket ke kotak. Kode akan terdeteksi otomatis.</p>
          <p className="mt-1 text-center text-xs text-white/60">Kalau sulit terbaca, naikkan kecerahan layar HP dan dekatkan sedikit.</p>
        </div>
      )}

      {kameraError && (
        <p role="status" className="mt-3 rounded-2xl bg-coral/12 px-4 py-3 text-sm text-coral animate-fade-up">{kameraError}</p>
      )}

      {/* Pesan hasil scan: hijau kalau berhasil, merah kalau ditolak */}
      {hasil && (
        <p role="status" className={`mt-3 rounded-2xl px-4 py-3 text-sm animate-fade-up ${hasil.ok ? "bg-leaf/12 text-forest" : "bg-coral/12 text-coral"}`}>
          {hasil.message}
        </p>
      )}

      {/* Jumlah pengunjung di dalam dan batang kapasitas (inilah angka Live Crowd) */}
      <div className="mt-6 rounded-2xl bg-paper p-5">
        {siapKapasitas && persen != null ? (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[13px] text-abu">Pengunjung di dalam sekarang</p>
                <p className="mt-1 font-display text-[32px] font-semibold leading-none tabular-nums text-forest">{tiket.inside}<span className="ml-1.5 font-sans text-base font-normal text-abu">/ {kapasitas} orang</span></p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-xs font-semibold text-ink">
                <span className="size-1.5 rounded-full" style={{ backgroundColor: warna }} aria-hidden="true" />{label} · {persen}%
              </span>
            </div>
            <div className="mt-4">
              <ProgressBar value={persen} fillClass={warna} trackClass="bg-ink/10" height="h-3" />
            </div>
            <p className="mt-3 text-xs text-abu">
              Angka ini tampil di Live Crowd aplikasi pengunjung{tiket.updatedAt ? `, terakhir berubah pukul ${tiket.updatedAt}` : ""}.
            </p>
          </>
        ) : (
          <p className="grid h-24 place-items-center rounded-2xl bg-white px-4 text-center text-sm text-abu">
            {tiket.error ? "Tidak bisa terhubung ke server." : "Memuat data tiket..."}
          </p>
        )}
      </div>
    </Card>
  );
}
