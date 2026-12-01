import WahanaIcon from "@/components/WahanaIcon";
import { Modal, PrimaryButton, SecondaryButton, inputClass, labelClass } from "@/components/admin/ui";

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

const ICON_OPTIONS = [
  { key: "ring", label: "Ban", cat: "Sewa Alat" },
  { key: "ring-big", label: "Ban Besar", cat: "Sewa Alat" },
  { key: "loker", label: "Loker", cat: "Sewa Alat" },
  { key: "train", label: "Kereta", cat: "Wahana" },
  { key: "bebek-gayung", label: "Bebek", cat: "Wahana" },
  { key: "atv", label: "ATV", cat: "Wahana" },
  { key: "flyingfox", label: "Flying Fox", cat: "Wahana" },
  { key: "carousel", label: "Komedi Putar", cat: "Wahana" },
] as const;

// Jendela form tambah atau edit wahana.
export default function FormWahana({ form, onChange, error, pending, onSave, onClose }: FormWahanaProps) {
  const opsi = ICON_OPTIONS.filter((o) => o.cat === form.category);
  const visibleOptions = opsi.length > 0 ? opsi : ICON_OPTIONS;

  const pilihKategori = (category: string) => {
    const inCat = ICON_OPTIONS.some((o) => o.key === form.icon && o.cat === category);
    const fallback = ICON_OPTIONS.find((o) => o.cat === category)?.key ?? form.icon;
    onChange({ ...form, category, icon: inCat ? form.icon : fallback });
  };

  return (
    <Modal title={form.id ? "Edit Wahana" : "Tambah Wahana"} onClose={onClose}>
      <form onSubmit={onSave} className="space-y-3">
        <label className={labelClass}>Nama wahana
          <input value={form.name} onChange={(e) => onChange({ ...form, name: e.target.value })} className={`${inputClass} mt-1`} required autoFocus />
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={labelClass}>Kategori
            <select value={form.category} onChange={(e) => pilihKategori(e.target.value)} className={`${inputClass} mt-1`}>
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

        <fieldset>
          <legend className={labelClass}>Ikon</legend>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {visibleOptions.map((o) => {
              const active = form.icon === o.key;
              return (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => onChange({ ...form, icon: o.key })}
                  className={`flex flex-col items-center gap-1 rounded-2xl border px-2 py-2 text-[11px] transition ${active ? "border-forest bg-leaf/12 text-forest" : "border-ink/10 bg-white text-abu hover:bg-paper"}`}
                  aria-pressed={active}
                  title={o.label}
                >
                  <span className="grid size-9 place-items-center rounded-full bg-paper text-ink">
                    <WahanaIcon name={o.key} variant="admin" size={18} />
                  </span>
                  <span className="leading-none">{o.label}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {error && <p role="alert" className="rounded-2xl bg-coral/12 px-4 py-2.5 text-sm text-coral">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <SecondaryButton onClick={onClose}>Batal</SecondaryButton>
          <PrimaryButton type="submit" className="h-11!" disabled={pending}>{pending ? "Menyimpan..." : "Simpan"}</PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
