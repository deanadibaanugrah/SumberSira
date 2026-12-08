// Ambil kode tiket dari isi QR e-tiket. Aplikasi mengisi QR dengan kode polos ("TK-1265"),
// tapi URL juga diterima (?code=, ?ticket=, atau segmen terakhir path).
export function kodeDariQr(raw: string): string {
  const teks = raw.trim();
  if (!teks) return "";
  let code = teks;
  try {
    const u = new URL(teks);
    code = u.searchParams.get("code") || u.searchParams.get("ticket") || u.pathname.split("/").filter(Boolean).pop() || teks;
  } catch { /* bukan URL */ }
  return code.trim().toUpperCase();
}
