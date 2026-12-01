"use client";

import { ScanLine } from "lucide-react";
import { useMemo, useRef, useState, type FormEvent } from "react";

import { AdminHeader, PrimaryButton } from "@/components/admin/ui";
import { checkIn, useTiket } from "@/viewmodels/tiket-viewmodel";

import CheckinTerbaru from "./CheckinTerbaru";
import DaftarTiket from "./DaftarTiket";
import ScanTiket from "./ScanTiket";
import StatTiket from "./StatTiket";

// Admin 3/7: Tiket & Check-in. Petugas memindai kode tiket di pintu masuk;
// jumlah orang yang sudah masuk dan belum keluar menjadi angka Live Crowd di aplikasi pengunjung.
// File ini memegang data dan pilihan pengguna, lalu menyusun bagian-bagiannya (StatTiket, ScanTiket, CheckinTerbaru, DaftarTiket).
export default function TiketView() {
  // Data tiket dan ringkasan live (orang di dalam, persen, terjual, belum datang).
  const tiket = useTiket();
  // Filter tabel, kata pencarian, kode yang diketik petugas, dan hasil scan terakhir.
  const [filter, setFilter] = useState("Semua");
  const [query, setQuery] = useState("");
  const [kode, setKode] = useState("");
  const [hasil, setHasil] = useState(null); // { ok, message }
  const [sibuk, setSibuk] = useState(false); // sedang menunggu jawaban server untuk scan terakhir
  const input = useRef(null);

  // Tiket yang tampil di tabel: cocok dengan filter dan pencarian (nama atau kode), urut dari yang terbaru dibeli.
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...tiket.tickets]
      .filter((t) => (filter === "Semua" || t.status === filter) && (!q || t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q)))
      .sort((a, b) => b.boughtAtMs - a.boughtAtMs);
  }, [tiket.tickets, filter, query]);

  // Proses check-in kode tiket: tampilkan hasil, kosongkan kolom, lalu fokus lagi.
  const scanKode = async (raw: string) => {
    const dipindai = raw.trim();
    if (!dipindai || sibuk) return;
    setKode("");
    setSibuk(true);
    setHasil(await checkIn(dipindai));
    setSibuk(false);
    input.current?.focus();
  };

  // Form scan: check-in kode yang diketik.
  const scan = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await scanKode(kode);
  };
  // Tombol Scan Tiket di atas: arahkan kursor ke kolom kode tiket.
  const fokusScan = () => {
    input.current?.focus();
    input.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  return (
    <>
      <AdminHeader title="Tiket & Check-in" subtitle="Tiket masuk online yang di scan di pintu menjadi data Live Crowd"
                   action={<PrimaryButton icon={ScanLine} onClick={fokusScan}>Scan Tiket</PrimaryButton>}
                   search={{ value: query, onChange: setQuery, placeholder: "Cari nama atau kode tiket..." }} />

      <StatTiket tiket={tiket} />

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[736fr_380fr]">
        <ScanTiket tiket={tiket} kode={kode} onKode={setKode} onScan={scan} onScanCode={scanKode} inputRef={input} hasil={hasil} sibuk={sibuk} />
        <CheckinTerbaru recent={tiket.recent} ready={tiket.ready} onRefresh={() => { void tiket.refresh(); setHasil(null); }} />
      </div>

      <DaftarTiket tiket={tiket} visible={visible} filter={filter} onFilter={setFilter}
                   query={query} onQuery={setQuery} onHasil={setHasil} />
    </>
  );
}
