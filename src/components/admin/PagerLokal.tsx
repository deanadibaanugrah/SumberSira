"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

// Semua daftar di panel admin menampilkan 10 baris per halaman; lebih dari itu pindah ke halaman berikutnya.
export const PER_HALAMAN = 10;

// Potong daftar yang sudah ada di browser menjadi halaman berisi 10 item.
// Halaman kembali ke 1 setiap jumlah item berubah (mis. filter atau kata pencarian diganti).
export function useHalaman<T>(items: T[], perHalaman = PER_HALAMAN) {
  const [state, setState] = useState({ page: 1, jumlah: items.length });
  if (state.jumlah !== items.length) setState({ page: 1, jumlah: items.length });
  const pages = Math.max(1, Math.ceil(items.length / perHalaman));
  const page = Math.min(state.page, pages);
  const start = (page - 1) * perHalaman;
  return {
    page,
    pages,
    start,
    total: items.length,
    perHalaman,
    slice: items.slice(start, start + perHalaman),
    setPage: (p: number) => setState({ page: Math.min(Math.max(1, p), pages), jumlah: items.length }),
  };
}

type PagerLokalProps = {
  page: number;
  pages: number;
  total: number;
  perHalaman: number;
  onPage: (page: number) => void;
  // "gelap" untuk panel hijau tua (mis. Belum Terjawab).
  tone?: "terang" | "gelap";
};

// Navigasi halaman untuk daftar yang datanya sudah diambil sekaligus. Tampilannya sama dengan Pager
// (yang dipakai daftar besar dengan halaman di query string). Satu halaman penuh: kontrol disembunyikan.
export default function PagerLokal({ page, pages, total, perHalaman, onPage, tone = "terang" }: PagerLokalProps) {
  if (total <= perHalaman) return null;
  const from = (page - 1) * perHalaman + 1;
  const to = Math.min(page * perHalaman, total);
  const gelap = tone === "gelap";
  const tombol = gelap
    ? "grid size-9 place-items-center rounded-full bg-white/12 text-white transition hover:bg-white/20 disabled:opacity-40"
    : "grid size-9 place-items-center rounded-full bg-paper text-ink transition hover:bg-leaf/12 disabled:opacity-40";
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-2">
      <p className={`text-sm ${gelap ? "text-white/70" : "text-abu"}`}>
        Menampilkan {from}–{to} dari {total}
      </p>
      <div className="flex items-center gap-2 text-sm">
        <button type="button" onClick={() => onPage(page - 1)} disabled={page <= 1} aria-label="Halaman sebelumnya" className={tombol}>
          <ChevronLeft size={17} />
        </button>
        <span className={`px-1 font-semibold ${gelap ? "text-white" : "text-ink"}`} aria-live="polite">
          Halaman {page} / {pages}
        </span>
        <button type="button" onClick={() => onPage(page + 1)} disabled={page >= pages} aria-label="Halaman berikutnya" className={tombol}>
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  );
}
