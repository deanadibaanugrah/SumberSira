"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";

// Foto galeri dari backend. Bila berkasnya tidak bisa dimuat (mis. tersimpan di disk laptop atau server lain),
// tampil kotak "Foto tidak tersedia", bukan teks alt yang bertumpuk dengan label di atasnya.
export default function FotoGambar({ src, alt }: { src: string; alt: string }) {
  const [gagal, setGagal] = useState(false);
  if (gagal) {
    return (
      <div role="img" aria-label={alt} className="absolute inset-0 grid place-items-center bg-paper text-abu">
        <span className="flex flex-col items-center gap-1.5 text-xs">
          <ImageOff size={22} aria-hidden="true" />
          Foto tidak tersedia
        </span>
      </div>
    );
  }
  // URL foto berasal dari backend (host berubah-ubah), jadi memakai img biasa, bukan next/image.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" onError={() => setGagal(true)} className="absolute inset-0 size-full object-cover" />;
}
