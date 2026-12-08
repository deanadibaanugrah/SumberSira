import 'dart:async';

import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:qr_flutter/qr_flutter.dart';

import '../../../data/app_state.dart';
import '../../../models/ticket.dart';
import '../../../theme/app_theme.dart';
import '../../../utils/format.dart';
import '../../../utils/routes.dart';
import '../../../widgets/app_background.dart';
import '../../../widgets/common.dart';
import '../../../widgets/glass.dart';
import '../../../widgets/struk.dart';
import '../../crowd/view/crowd_widgets.dart';
import 'qris_sheet.dart';

// Halaman hasil input: e-tiket berisi QR kode tiket (hero), status, dan detail pesanan.
// Selama halaman terbuka, tiket dibaca ulang dari server tiap 5 detik, jadi begitu petugas memindai
// QR di pintu masuk (atau pembayaran tunai dikonfirmasi di loket), tampilan langsung diperbarui.
class ETicketScreen extends StatefulWidget {
  const ETicketScreen({super.key, required this.code});

  // [P5 Kirim data antar halaman] Kode tiket diterima lewat constructor dari halaman sebelumnya.
  final String code;

  @override
  State<ETicketScreen> createState() => _ETicketScreenState();
}

class _ETicketScreenState extends State<ETicketScreen> {
  Timer? _poll;
  // True selama gambar e-tiket dibuat, supaya tombol tidak ditekan dua kali.
  bool _membuatGambar = false;

  String get code => widget.code;

  @override
  void initState() {
    super.initState();
    AppState.instance.refreshTicket(code);
    _poll = Timer.periodic(
      const Duration(seconds: 5),
      (_) => AppState.instance.refreshTicket(code),
    );
  }

  @override
  void dispose() {
    _poll?.cancel();
    super.dispose();
  }

  // QRIS yang belum lunas: buka lagi sheet pembayaran, lalu baca ulang tiket dari server.
  Future<void> _lanjutBayar(Ticket t) async {
    await showGlassSheet<bool>(context, builder: (_) => QrisSheet(ticket: t));
    if (!mounted) return;
    AppState.instance.refreshTicket(code);
  }

  // Pesan di bawah QR untuk QRIS yang belum lunas.
  static String _pesanBelumBayar(Ticket t) => t.bisaDibayar
      ? 'Pembayaran belum diterima, jadi tiket ini belum bisa dipakai masuk. Selesaikan pembayaran dulu.'
      : 'Pembayaran ${t.paymentStatus == PaymentStatus.expired ? 'kedaluwarsa' : 'tidak selesai'}. Tiket ini tidak berlaku, silakan pesan ulang.';

  // Pesan di bawah QR sesuai status tiket.
  static const _messages = {
    TicketStatus.waiting: 'Tunjukkan QR ini ke petugas di pintu masuk. Setelah di scan, kamu ikut terhitung di Live Crowd.',
    TicketStatus.inside: 'Kamu sudah masuk dan ikut terhitung di Live Crowd. Selamat bermain air!',
    TicketStatus.out: 'Tiket sudah dipakai. Terima kasih sudah berkunjung!',
  };

  // Isi struk gambar e-tiket: data yang sama dengan kartu di layar, nomor WhatsApp disamarkan.
  StrukData _struk(Ticket t) {
    final lunas = t.paymentStatus == PaymentStatus.paid;
    return StrukData(
      jenis: 'E-Tiket Masuk',
      judul: lunas ? 'Pembayaran Berhasil' : 'Bayar Tunai di Loket',
      lunas: lunas,
      kode: t.code,
      nominal: t.total == null ? '—' : rupiah(t.total!),
      baris: [
        ('Nama', t.name),
        (
          'Pengunjung',
          '${t.adults} orang${t.kids > 0 ? ' + ${t.kids} balita' : ''}',
        ),
        ('Parkir', t.parking.label),
        ('Jam datang', t.arrival.isEmpty ? '-' : t.arrival),
        ('Berlaku', t.date.isEmpty ? tanggalHariIni() : t.date),
        ('Dibeli', 'Pukul ${t.boughtAt}'),
        ('WhatsApp', samarkanNomor(t.whatsapp)),
        ('Pembayaran', t.labelPembayaran),
      ],
      qr: t.code,
      catatanQr: switch (t.status) {
        TicketStatus.waiting => 'Tunjukkan QR ini ke petugas di pintu masuk.',
        TicketStatus.inside =>
          'Sudah masuk${t.checkInAt == null ? '' : ' pukul ${t.checkInAt}'}. Selamat bermain air!',
        TicketStatus.out =>
          'Tiket sudah dipakai. Terima kasih sudah berkunjung!',
      },
      namaFile: 'E-Tiket-Sumber-Sira-${t.code}.png',
      pesan:
          'E-Tiket Sumber Sira ${t.code}. Tunjukkan QR di gambar ini ke petugas di pintu masuk.',
    );
  }

  // Membuat gambar e-tiket lalu membuka menu bagikan (pilih WhatsApp atau simpan ke galeri).
  Future<void> _kirimGambar(Ticket t) async {
    if (_membuatGambar) return;
    setState(() => _membuatGambar = true);
    await bagikanStruk(context, _struk(t));
    if (mounted) setState(() => _membuatGambar = false);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: const PageAppBar(title: 'E-Tiket Masuk'),
      body: AppBackground(
        child: ListenableBuilder(
          listenable: AppState.instance,
          builder: (context, _) {
            final t = AppState.instance.find(code);
            if (t == null) {
              return ResponsiveBody(
                children: [
                  AppCard(
                    child: Text(
                      'Tiket $code tidak ditemukan.',
                      style: AppText.body,
                    ),
                  ),
                ],
              );
            }
            final rows = [
              ('Nama', t.name),
              (
                'Pengunjung',
                '${t.adults} orang${t.kids > 0 ? ' + ${t.kids} balita' : ''}',
              ),
              ('Parkir', t.parking.label),
              ('Jam datang', t.arrival.isEmpty ? '-' : t.arrival),
              ('WhatsApp', t.whatsapp.isEmpty ? '-' : t.whatsapp),
              ('Berlaku', t.date.isEmpty ? tanggalHariIni() : t.date),
              ('Dibeli', 'Pukul ${t.boughtAt}'),
              ('Pembayaran', t.labelPembayaran),
              ('Total', t.total == null ? '—' : rupiah(t.total!)),
            ];
            final last = rows.length - 1;
            return ResponsiveBody(
              children: [
                // Kartu e-tiket: judul dan status, QR besar, sobekan tiket, lalu rincian pesanan.
                AppCard(
                  radius: 28,
                  padding: EdgeInsets.zero,
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(28),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        ColoredBox(
                          color: AppColors.forest,
                          child: Column(
                            children: [
                              Padding(
                                padding: const EdgeInsets.fromLTRB(
                                  20,
                                  20,
                                  16,
                                  0,
                                ),
                                child: Row(
                                  children: [
                                    const Icon(
                                      CupertinoIcons.ticket_fill,
                                      size: 20,
                                      color: Colors.white,
                                    ),
                                    const SizedBox(width: 10),
                                    Expanded(
                                      child: Text(
                                        'Tiket Masuk Sumber Sira',
                                        style: AppText.display(
                                          18,
                                          color: Colors.white,
                                        ),
                                      ),
                                    ),
                                    TiketChip(t),
                                  ],
                                ),
                              ),
                              Padding(
                                padding: const EdgeInsets.fromLTRB(
                                  20,
                                  20,
                                  20,
                                  22,
                                ),
                                child: Column(
                                  children: [
                                    // QRIS belum lunas: QR masuk tidak ditampilkan supaya tidak
                                    // dikira tiket sah (petugas juga tidak bisa check-in).
                                    if (t.belumBayar)
                                      Container(
                                        width: 228,
                                        height: 228,
                                        padding: const EdgeInsets.all(24),
                                        decoration: BoxDecoration(
                                          color: Colors.white,
                                          borderRadius: BorderRadius.circular(
                                            22,
                                          ),
                                          border: Border.all(
                                            color: AppColors.line,
                                          ),
                                        ),
                                        child: Column(
                                          mainAxisAlignment:
                                              MainAxisAlignment.center,
                                          children: [
                                            Icon(
                                              t.bisaDibayar
                                                  ? CupertinoIcons.clock
                                                  : CupertinoIcons.xmark_circle,
                                              size: 40,
                                              color: t.bisaDibayar
                                                  ? AppColors.abu
                                                  : AppColors.coral,
                                            ),
                                            const SizedBox(height: 12),
                                            Text(
                                              t.bisaDibayar
                                                  ? 'QR masuk muncul setelah pembayaran lunas'
                                                  : 'Pembayaran tidak selesai',
                                              textAlign: TextAlign.center,
                                              style: AppText.subheadline,
                                            ),
                                          ],
                                        ),
                                      )
                                    else
                                      Opacity(
                                        opacity:
                                            t.status == TicketStatus.waiting
                                            ? 1
                                            : .45,
                                        child: Container(
                                          padding: const EdgeInsets.all(14),
                                          decoration: BoxDecoration(
                                            color: Colors.white,
                                            borderRadius: BorderRadius.circular(
                                              22,
                                            ),
                                            border: Border.all(
                                              color: AppColors.line,
                                            ),
                                          ),
                                          child: QrImageView(
                                            data: t.code,
                                            size: 200,
                                            eyeStyle: const QrEyeStyle(
                                              eyeShape: QrEyeShape.square,
                                              color: AppColors.ink,
                                            ),
                                            dataModuleStyle:
                                                const QrDataModuleStyle(
                                                  dataModuleShape:
                                                      QrDataModuleShape.square,
                                                  color: AppColors.ink,
                                                ),
                                          ),
                                        ),
                                      ),
                                    const SizedBox(height: 14),
                                    Text(
                                      t.code,
                                      style: AppText.display(
                                        28,
                                        color: Colors.white,
                                        weight: FontWeight.w700,
                                      ),
                                    ),
                                    const SizedBox(height: 10),
                                    Text(
                                      t.belumBayar
                                          ? _pesanBelumBayar(t)
                                          : _messages[t.status]!,
                                      textAlign: TextAlign.center,
                                      style: AppText.subheadline.copyWith(
                                        color: AppColors.putih72,
                                      ),
                                    ),
                                    if (t.checkInAt != null) ...[
                                      const SizedBox(height: 6),
                                      Text(
                                        'Masuk ${t.checkInAt}',
                                        style: AppText.number(
                                          13,
                                          color: Colors.white,
                                        ),
                                      ),
                                    ],
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                        const TicketDivider(),
                        Padding(
                          padding: const EdgeInsets.fromLTRB(20, 4, 20, 16),
                          child: Column(
                            children: [
                              for (final (i, (label, value))
                                  in rows.indexed) ...[
                                if (i == last)
                                  const Padding(
                                    padding: EdgeInsets.symmetric(vertical: 6),
                                    child: Divider(),
                                  ),
                                DetailRow(label, value, strong: i == last),
                              ],
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 20),
                if (t.bisaDibayar) ...[
                  PrimaryButton(
                    label: 'Lanjutkan Pembayaran',
                    onPressed: () => _lanjutBayar(t),
                  ),
                  const SizedBox(height: 16),
                ],
                // Tanpa login: e-tiket dikirim sebagai gambar (seperti bukti transfer mobile banking)
                // dan riwayatnya dicari lewat nomor WhatsApp. Tiket QRIS yang belum lunas tidak dikirim,
                // karena belum bisa dipakai masuk.
                if (t.whatsapp.isNotEmpty && !t.belumBayar) ...[
                  TintedButton(
                    label: _membuatGambar
                        ? 'Membuat gambar...'
                        : 'Kirim E-Tiket ke WhatsApp',
                    icon: CupertinoIcons.square_arrow_up,
                    onPressed: _membuatGambar ? null : () => _kirimGambar(t),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'E-tiket dikirim sebagai gambar. Pilih WhatsApp di menu bagikan, atau simpan ke galeri. Riwayatnya tersimpan di nomor ${t.whatsapp}.',
                    textAlign: TextAlign.center,
                    style: AppText.footnote,
                  ),
                  const SizedBox(height: 16),
                ],
                PrimaryButton(
                  label: 'Selesai',
                  onPressed: () => Navigator.popUntil(
                    context,
                    ModalRoute.withName(AppRoutes.main),
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}
