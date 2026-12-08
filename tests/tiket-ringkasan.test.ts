import { describe, expect, it } from "vitest";

import { belumBayar, labelBelumBayar, ringkasan } from "@/viewmodels/tiket-viewmodel";
import type { Ticket } from "@/models/ticket";

// Tiket QRIS tercatat sejak pengunjung membuka layar bayar. Selama belum lunas,
// tiket itu tidak boleh terhitung terjual atau "belum datang" di panel admin.
function tiket(kode: string, payment: string, paymentStatus: string, status: Ticket["status"] = "Belum masuk"): Ticket {
  return {
    id: kode, code: kode, name: "Uji", whatsapp: "081200001111", adults: 2, kids: 0, parking: "none",
    payment, paymentStatus, total: 10000, status, boughtAt: "10.00", checkInAt: null, checkOutAt: null,
    boughtAtMs: 0, checkInMs: null, checkOutMs: null, fromApp: true, visitDate: "2026-12-08",
  };
}

describe("tiket QRIS yang belum lunas", () => {
  const daftar = [
    tiket("TK-1", "qris", "paid"),
    tiket("TK-2", "qris", "pending"),
    tiket("TK-3", "qris", "expired"),
    tiket("TK-4", "cash", "pending"),
  ];

  it("hanya QRIS yang belum lunas yang ditandai", () => {
    expect(daftar.map(belumBayar)).toEqual([false, true, true, false]);
    expect(labelBelumBayar(daftar[1])).toBe("Belum dibayar");
    expect(labelBelumBayar(daftar[2])).toBe("Tidak berlaku");
  });

  it("tidak dihitung terjual atau belum datang", () => {
    const r = ringkasan(daftar, 300);
    // TK-1 (QRIS lunas) dan TK-4 (tunai, dibayar di loket) saja.
    expect(r.sold).toBe(2);
    expect(r.waiting).toBe(4);
  });
});
