"use client";

import { Check } from "lucide-react";

import { Avatar, Card, CardTitle, FilterPills, StatusPill } from "@/components/admin/ui";
import type { Booking } from "@/models/booking";
import { LIMIT_BOOKING } from "@/viewmodels/booking-viewmodel";

// Pilihan filter status booking. "Batal" mencakup kedaluwarsa dan dibatalkan.
const FILTERS = ["Semua", "Menunggu", "Lunas", "Batal"];

type DaftarBookingProps = {
  visible: Booking[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
  filter: string;
  onFilter: (value: string) => void;
  query: string;
  onQuery: (value: string) => void;
  total: number;
  page: number;
  onPage: (page: number) => void;
  ready: boolean;
  error: string | null;
};

// Daftar booking: filter status, kotak cari (layar kecil), tabel, dan nomor halaman.
export default function DaftarBooking({ visible, selectedCode, onSelect, filter, onFilter, query, onQuery, total, page, onPage, ready, error }: DaftarBookingProps) {
  // Nomor halaman mengikuti total data (100 booking per halaman).
  const pages = Math.max(1, Math.ceil(total / LIMIT_BOOKING));
  return (
    <Card className="flex flex-col px-4! pt-5!">
      <div className="px-2">
        <CardTitle>Daftar Booking</CardTitle>
        <div className="mt-4"><FilterPills options={FILTERS} value={filter} onChange={onFilter} label="Filter status booking" /></div>
        {/* Kotak cari di header hanya muncul di layar lebar; di layar kecil pakai kotak ini. */}
        <input value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Cari nama pemesan..." aria-label="Cari nama pemesan"
               className="mt-3 h-10 w-full rounded-full bg-paper px-4 text-sm outline-none focus:ring-2 focus:ring-leaf/30 md:hidden" />
      </div>

      {/* Di HP tabel diganti kartu agar nama, item, jam, dan status terbaca tanpa menggeser layar. */}
      <ul className="mt-4 space-y-2 md:hidden">
        {visible.map((r) => {
          const active = r.code === selectedCode;
          return (
            <li key={r.code}>
              <button type="button" onClick={() => onSelect(r.code)} aria-pressed={active}
                      className={`w-full rounded-2xl p-3 text-left transition ${active ? "bg-leaf/12 ring-1 ring-leaf" : "bg-paper"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={r.name} size={32} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{r.name}</p>
                      <p className="truncate text-xs text-abu">{r.lines.map((l) => `${l.qty}x ${l.name}`).join(", ") || "-"}</p>
                    </div>
                  </div>
                  <StatusPill status={r.status} />
                </div>
                <p className="mt-2 font-mono text-xs text-abu">{r.slotLabel} · {r.lines.reduce((s, l) => s + l.qty, 0)} item</p>
              </button>
            </li>
          );
        })}
        {visible.length === 0 && (
          <li className="rounded-2xl bg-paper px-5 py-10 text-center text-sm text-abu">
            {!ready ? (error ? "Tidak bisa terhubung ke server." : "Memuat booking...") : "Tidak ada booking yang cocok."}
          </li>
        )}
      </ul>

      <div className="mt-4 hidden overflow-x-auto md:block">
        {/* Tabel booking, klik satu baris untuk melihat detailnya */}
        <table className="w-full min-w-[600px] border-separate border-spacing-y-2.5 text-left text-sm">
          <thead className="text-[13px] text-abu">
            <tr>
              <th className="pl-[44px] font-normal">Pemesan</th>
              <th className="font-normal">Item</th>
              <th className="font-normal">Jam</th>
              <th className="font-normal">Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => {
              const active = r.code === selectedCode;
              return (
                <tr key={r.code} onClick={() => onSelect(r.code)} tabIndex={0} aria-label={`Lihat detail booking ${r.name}`}
                    onKeyDown={(e) => e.key === "Enter" && onSelect(r.code)}
                    className={`cursor-pointer outline-none transition [&>td:first-child]:rounded-l-2xl [&>td:last-child]:rounded-r-2xl [&>td]:border-y-[1.5px] [&>td:first-child]:border-l-[1.5px] [&>td:last-child]:border-r-[1.5px] focus-visible:[&>td]:border-leaf ${
                      active ? "bg-leaf/12 [&>td]:border-leaf" : "bg-paper hover:bg-leaf/12 [&>td]:border-transparent"}`}>
                  <td className="h-[60px] pl-4">
                    <span className="flex items-center gap-3">
                      <span aria-hidden="true" className={`grid size-4 shrink-0 place-items-center rounded-[5px] border-[1.5px] ${active ? "border-forest bg-forest text-white" : "border-ink/30 bg-white"}`}>
                        {active && <Check size={11} strokeWidth={3} />}
                      </span>
                      <Avatar name={r.name} size={32} />
                      <span>
                        <span className="block font-semibold leading-tight text-ink">{r.name}</span>
                        <span className="block text-xs text-abu">{r.lines.reduce((s, l) => s + l.qty, 0)} item</span>
                      </span>
                    </span>
                  </td>
                  <td className="text-ink">{r.lines.map((l) => `${l.qty}x ${l.name}`).join(", ") || "-"}</td>
                  <td className="font-mono text-ink">{r.slotLabel}</td>
                  <td className="pr-4"><StatusPill status={r.status} /></td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr><td colSpan={4} className="rounded-2xl bg-paper px-5 py-10 text-center text-abu">
                {!ready ? (error ? "Tidak bisa terhubung ke server." : "Memuat booking...") : "Tidak ada booking yang cocok."}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 px-2 pt-6">
        <p className="text-sm text-abu">Halaman {page} dari {pages} · {total} booking</p>
        {/* Nomor halaman mengikuti jumlah data; halaman aktif disorot dan bisa diklik */}
        <div className="flex gap-2 text-sm font-semibold" aria-label="Halaman">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" aria-current={n === page ? "page" : undefined} onClick={() => onPage(n)}
                    className={`grid size-10 place-items-center rounded-full transition ${n === page ? "bg-forest text-white" : "bg-paper text-ink hover:bg-leaf/12"}`}>{n}</button>
          ))}
        </div>
      </div>
    </Card>
  );
}
