"use client";

import BarChart from "@/components/charts/BarChart";
import { Card, CardTitle } from "@/components/admin/ui";
import { niceTicks } from "@/lib/nice-ticks";
import { useCrowd } from "@/viewmodels/crowd-viewmodel";

// Keramaian per jam hari ini dari server (/crowd → forecast), dihitung dari tiket di database.
// Batang penuh = jumlah orang di dalam yang tercatat (dari jam check-in/check-out). Jam dengan keramaian Sedang ke atas
// diberi warna hijau tua. Batang putus-putus = prakiraan jam yang belum datang (rata-rata jam yang sama 7 hari terakhir).
export default function LiveCrowdMonitor() {
  const { data, ready, error } = useCrowd();
  const capacity = data?.capacity ?? 0;
  const chart = (data?.forecast ?? []).map((f) => ({ label: `${f.hour}.00`, value: f.count, muted: f.kind === "prakiraan" }));
  const kosong = chart.every((d) => d.value === 0);
  const adaPrakiraan = chart.some((d) => d.muted);
  return (
    <Card>
      <CardTitle sub="Jumlah orang di dalam per jam, dari tiket yang di scan hari ini"
                 right={
                   <div className="flex flex-wrap gap-2 text-[13px] text-ink">
                     <span className="flex h-8 items-center gap-2 rounded-full bg-paper px-3"><span className="size-2 rounded-full bg-forest" /> Sedang ke atas</span>
                     <span className="flex h-8 items-center gap-2 rounded-full bg-paper px-3"><span className="size-2 rounded-full bg-leaf" /> Sepi</span>
                     {adaPrakiraan && (
                       <span className="flex h-8 items-center gap-2 rounded-full bg-paper px-3"><span className="size-2 rounded-full border border-dashed border-forest/60" /> Prakiraan</span>
                     )}
                   </div>
                 }>
        Live Crowd Monitor
      </CardTitle>
      <div className="mt-8">
        {chart.length > 0 ? (
          <BarChart data={chart} ticks={niceTicks(Math.max(...chart.map((d) => d.value)))} highlight={(d) => d.value >= capacity * 0.4}
                    tooltip={(d) => `${d.value} orang${d.muted ? " (prakiraan)" : ""}`} />
        ) : (
          <p className="grid h-[174px] place-items-center rounded-2xl bg-paper px-6 text-center text-sm text-abu">
            {!ready ? (error ? "Tidak bisa terhubung ke server." : "Memuat grafik...") : "Data keramaian belum tersedia hari ini."}
          </p>
        )}
        {chart.length > 0 && kosong && <p className="mt-4 text-center text-[13px] text-abu">Belum ada pengunjung tercatat hari ini. Batang naik saat tiket di scan masuk.</p>}
        {chart.length > 0 && !kosong && adaPrakiraan && (
          <p className="mt-4 text-center text-[13px] text-abu">Jam yang belum datang memakai rata-rata jam yang sama dalam 7 hari terakhir.</p>
        )}
      </div>
    </Card>
  );
}
