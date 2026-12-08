// Model: bentuk data yang dipakai View dan ViewModel.
// Live Crowd publik untuk halaman yang belum login (widget di halaman login) dan monitor dashboard.
// Mengambil /api/crowd dengan bentuk asli backend: angka ringkas + keramaian per jam hari ini (forecast).
// forecast dihitung server dari tiket di database: jam yang sudah dimulai = "aktual" (dari check-in/check-out),
// jam berikutnya = "prakiraan" (rata-rata jam yang sama 7 hari terakhir).
// Tanpa data pengunjung. Di dalam panel admin, data tiket live ada di src/viewmodels/tiket-viewmodel.ts.
export type CrowdForecast = { hour: string; count: number; kind?: "aktual" | "prakiraan" };

export type Crowd = {
  inside: number; percent: number; label: string; capacity: number;
  updatedAt: string | null; forecast: CrowdForecast[];
};
