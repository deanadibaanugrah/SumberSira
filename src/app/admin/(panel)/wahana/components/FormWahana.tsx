"use client";

import { useId, useState } from "react";
import { Check, Sparkles } from "lucide-react";

import { GambarIkon } from "@/components/WahanaIcon";
import { Modal, PrimaryButton, SecondaryButton, inputClass, labelClass } from "@/components/admin/ui";
import { GRUP_IKON, IKON_CADANGAN, IKON_WAHANA, cariIkon, saranIkon, type GrupIkon } from "@/lib/ikon-wahana";

type WahanaForm = {
  id?: string;
  name: string;
  category: string;
  price: string;
  unit: string;
  status: string;
  icon: string;
};

type FormWahanaProps = {
  form: WahanaForm;
  onChange: (form: WahanaForm) => void;
  error: string;
  pending: boolean;
  onSave: (e: React.FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

// Jendela form tambah atau edit wahana.
export default function FormWahana({ form, onChange, error, pending, onSave, onClose }: FormWahanaProps) {
  const terpilih = cariIkon(form.icon) ?? IKON_CADANGAN;
  // Saat menambah wahana baru, ikon mengikuti nama yang diketik sampai admin memilih sendiri.
  const [manual, setManual] = useState(Boolean(form.id));
  const [tab, setTab] = useState<GrupIkon>(terpilih.grup);
  const saran = saranIkon(form.name);
  const idJudul = useId();

  const ubahNama = (name: string) => {
    if (manual) return onChange({ ...form, name });
    const tebakan = saranIkon(name, 1)[0] ?? IKON_CADANGAN;
    setTab(tebakan.grup);
    onChange({ ...form, name, icon: tebakan.key });
  };

  const pilihIkon = (key: string) => {
    setManual(true);
    onChange({ ...form, icon: key });
  };

  const isiTab = IKON_WAHANA.filter((i) => i.grup === tab);

  return (
    <Modal title={form.id ? "Edit Wahana" : "Tambah Wahana"} onClose={onClose} lebar="lg">
      <form onSubmit={onSave} className="space-y-3">
        <label className={labelClass}>Nama wahana
          <input value={form.name} onChange={(e) => ubahNama(e.target.value)} className={`${inputClass} mt-1`} required autoFocus />
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={labelClass}>Kategori
            <select value={form.category} onChange={(e) => onChange({ ...form, category: e.target.value })} className={`${inputClass} mt-1`}>
              <option>Wahana</option><option>Sewa Alat</option>
            </select>
          </label>
          <label className={labelClass}>Status
            <select value={form.status} onChange={(e) => onChange({ ...form, status: e.target.value })} className={`${inputClass} mt-1`}>
              <option>Aktif</option><option>Nonaktif</option>
            </select>
          </label>
          <label className={labelClass}>Harga (Rp)
            <input type="number" min="0" step="500" value={form.price} onChange={(e) => onChange({ ...form, price: e.target.value })}
                   className={`${inputClass} mt-1`} required />
          </label>
          <label className={labelClass}>Satuan (opsional)
            <input value={form.unit} onChange={(e) => onChange({ ...form, unit: e.target.value })} placeholder="kepala / 15 menit"
                   className={`${inputClass} mt-1`} />
          </label>
        </div>

        <div role="group" aria-labelledby={idJudul} className="rounded-2xl border border-ink/10 bg-paper/60 p-3">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-forest text-white shadow-sm">
              <GambarIkon ikon={terpilih} size={22} />
            </span>
            <div className="min-w-0">
              <p id={idJudul} className="text-[13px] text-abu">Ikon</p>
              <p className="truncate text-sm font-semibold text-ink">{terpilih.label}</p>
            </div>
          </div>

          {saran.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[12px] text-abu">
                <Sparkles size={13} aria-hidden="true" className="text-leaf" />
                Cocok untuk &ldquo;{form.name.trim()}&rdquo;
              </span>
              {saran.map((s) => {
                const aktif = s.key === terpilih.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => { setTab(s.grup); pilihIkon(s.key); }}
                    aria-pressed={aktif}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-full border pl-1.5 pr-3 text-[12px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf/50 ${aktif ? "border-forest bg-forest text-white" : "border-ink/10 bg-white text-ink hover:border-leaf/50"}`}
                  >
                    <GambarIkon ikon={s} size={16} />
                    {s.label}
                  </button>
                );
              })}
            </div>
          )}

          <div role="tablist" aria-label="Kelompok ikon" className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-white p-1 ring-1 ring-ink/5">
            {GRUP_IKON.map((g) => {
              const aktif = g.key === tab;
              return (
                <button
                  key={g.key}
                  type="button"
                  role="tab"
                  aria-selected={aktif}
                  onClick={() => setTab(g.key)}
                  className={`relative h-9 rounded-lg px-2 text-[12px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf/50 ${aktif ? "bg-forest text-white shadow-sm" : "text-abu hover:bg-paper hover:text-ink"}`}
                >
                  <span className="sm:hidden">{g.pendek}</span>
                  <span className="hidden sm:inline">{g.label}</span>
                  {g.key === terpilih.grup && !aktif && (
                    <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-leaf" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="mt-3 grid min-h-[192px] grid-cols-4 content-start gap-2 sm:grid-cols-5">
            {isiTab.map((o) => {
              const aktif = o.key === terpilih.key;
              return (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => pilihIkon(o.key)}
                  aria-pressed={aktif}
                  title={o.label}
                  className={`group relative flex h-[92px] flex-col items-center justify-start gap-1.5 rounded-2xl border px-1 pt-2.5 text-[11px] leading-tight transition motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf/50 ${aktif ? "border-forest bg-white text-forest shadow-[0_6px_16px_-8px_rgb(27_67_50/0.45)]" : "border-transparent bg-white text-abu hover:border-leaf/40 hover:text-ink hover:shadow-sm"}`}
                >
                  <span className={`grid size-10 place-items-center rounded-xl transition ${aktif ? "bg-forest text-white" : "bg-paper text-forest group-hover:bg-leaf/12"}`}>
                    <GambarIkon ikon={o} size={22} />
                  </span>
                  <span className={`line-clamp-2 px-0.5 text-center ${aktif ? "font-semibold" : ""}`}>{o.label}</span>
                  {aktif && (
                    <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-leaf text-white" aria-hidden="true">
                      <Check size={10} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {error && <p role="alert" className="rounded-2xl bg-coral/12 px-4 py-2.5 text-sm text-coral">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <SecondaryButton onClick={onClose}>Batal</SecondaryButton>
          <PrimaryButton type="submit" className="h-11!" disabled={pending}>{pending ? "Menyimpan..." : "Simpan"}</PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
