import { IKON_CADANGAN, cariIkon, type IkonWahana } from "@/lib/ikon-wahana";

// Ikon wahana/sewa dari daftar di src/lib/ikon-wahana.ts (sama dengan aplikasi mobile).
// Menerima kunci ikon ("flyingfox", "sepeda"), id wahana ("bebek-gayung"), atau nama wahana.
type Props = { name: string; size?: number; variant?: "mobile" | "admin"; className?: string; category?: string };

export function GambarIkon({ ikon, size = 24, className = "" }: { ikon: IkonWahana; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ikon.elemen.map(([tag, a], i) => {
        if (tag === "path") return <path key={i} d={a.d} />;
        if (tag === "rect") return <rect key={i} {...a} />;
        if (tag === "ellipse") return <ellipse key={i} {...a} />;
        const { isi, ...lingkaran } = a;
        return isi ? <circle key={i} {...lingkaran} fill="currentColor" stroke="none" /> : <circle key={i} {...lingkaran} />;
      })}
    </svg>
  );
}

// Kalau ikon tidak dikenali, tampilkan ikon tiket umum, bukan ikon wahana lain yang menyesatkan.
export default function WahanaIcon({ name, size = 26, className = "" }: Props) {
  return <GambarIkon ikon={cariIkon(name) ?? IKON_CADANGAN} size={size} className={className} />;
}
