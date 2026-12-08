import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import FormWahana from "@/app/admin/(panel)/wahana/components/FormWahana";

type Isian = { id?: string; name: string; category: string; price: string; unit: string; status: string; icon: string };

const catat = vi.fn<(form: Isian) => void>();
const ikonTerakhir = () => catat.mock.lastCall?.[0].icon;

function Bungkus({ awal }: { awal: Isian }) {
  const [form, setForm] = useState(awal);
  const ubah = (f: Isian) => { setForm(f); catat(f); };
  return <FormWahana form={form} onChange={ubah} error="" pending={false} onSave={(e) => e.preventDefault()} onClose={() => {}} />;
}

const BARU: Isian = { name: "", category: "Wahana", price: "", unit: "", status: "Aktif", icon: "tiket" };

// Pemilih ikon di form wahana: menambah wahana baru langsung menyarankan ikon dari namanya,
// sedangkan saat mengedit, ikon lama tidak diganti diam-diam.
describe("pemilih ikon form wahana", () => {
  it("ikon mengikuti nama saat menambah, sampai admin memilih sendiri", () => {
    render(<Bungkus awal={BARU} />);
    const nama = screen.getByLabelText("Nama wahana");

    fireEvent.change(nama, { target: { value: "Sepeda" } });
    expect(ikonTerakhir()).toBe("sepeda");
    fireEvent.change(nama, { target: { value: "Sepeda Air" } });
    expect(ikonTerakhir()).toBe("duck");

    fireEvent.click(screen.getByRole("tab", { name: /Sewa & Fasilitas/ }));
    fireEvent.click(screen.getByRole("button", { name: "Loker" }));
    expect(ikonTerakhir()).toBe("locker");
    fireEvent.change(nama, { target: { value: "Sepeda Gunung" } });
    expect(ikonTerakhir()).toBe("locker");
  });

  it("saat mengedit, ikon lama dipertahankan dan saran bisa dipilih", () => {
    render(<Bungkus awal={{ ...BARU, id: "sepeda", name: "Sepeda", icon: "carousel" }} />);
    expect(screen.getByRole("button", { name: "Komedi Putar" }).getAttribute("aria-pressed")).toBe("true");

    const saran = screen.getAllByRole("button", { name: "Sepeda" });
    fireEvent.click(saran[0]);
    expect(ikonTerakhir()).toBe("sepeda");
  });
});
