import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:qr_flutter/qr_flutter.dart';

import '../../../data/api_client.dart';
import '../../../models/payment.dart';
import '../../../models/ticket.dart';
import '../../../theme/app_theme.dart';
import '../../../utils/format.dart';
import '../../../widgets/common.dart';
import '../../../widgets/motion.dart';
import '../../booking/repository/payment_repository.dart';

// Sheet pembayaran QRIS: QR asli dari server (dibuat bersama tiket). Status pembayaran diperiksa
// ke server tiap 3 detik selama sheet tampil. Backend mode simulasi menampilkan tombol "Saya Sudah
// Bayar"; mode sungguhan hanya menampilkan indikator menunggu sampai dibayar dari aplikasi pembayaran.
// Dipakai dari form beli tiket dan dari e-tiket (tombol Lanjutkan Pembayaran). Hasil pop: true bila lunas.
class QrisSheet extends StatefulWidget {
  const QrisSheet({super.key, required this.ticket});

  final Ticket ticket;

  @override
  State<QrisSheet> createState() => QrisSheetState();
}

class QrisSheetState extends State<QrisSheet> {
  late PaymentInfo _pay;
  Timer? _poll;
  // True selama tombol "Saya Sudah Bayar" (mode simulasi) sedang memproses.
  bool _confirming = false;
  // Pesan gagal dari tombol "Saya Sudah Bayar", tampil di bawah indikator menunggu.
  String? _galat;
  // True setelah link gambar QR disalin (mode Midtrans).
  bool _disalin = false;

  // Mode Midtrans: QRIS Simulator sandbox meminta URL gambar QR (bukan isi QR), jadi link
  // gambar dari Midtrans bisa disalin lalu ditempel di simulator. Di produksi tetap berguna
  // untuk membuka QR di perangkat lain.
  Future<void> _salinLinkQr(String url) async {
    await Clipboard.setData(ClipboardData(text: url));
    if (!mounted) return;
    setState(() => _disalin = true);
  }

  @override
  void initState() {
    super.initState();
    // Data pembayaran dari respons pembuatan tiket; id dipakai untuk polling.
    _pay = PaymentInfo(
      id: widget.ticket.paymentId ?? '',
      status: widget.ticket.paymentStatus.name,
      amount: widget.ticket.total ?? 0,
      provider: widget.ticket.paymentProvider,
      qrString: widget.ticket.qrString,
      qrUrl: widget.ticket.qrUrl,
      expiresAt: widget.ticket.expiresAt,
    );
    _poll = Timer.periodic(const Duration(seconds: 3), (_) => _periksa());
  }

  @override
  void dispose() {
    _poll?.cancel();
    super.dispose();
  }

  // Polling GET /payments/:id (bagian 6 planning). Berhenti sendiri saat status sudah final.
  Future<void> _periksa() async {
    if (_pay.id.isEmpty || _pay.selesai || _pay.tutup) return;
    try {
      final p = await PaymentRepository.instance.fetchPayment(_pay.id);
      if (!mounted) return;
      setState(() => _pay = p);
      if (p.selesai) _tuntaskan();
    } on ApiException {
      // server tidak terjangkau: dicoba lagi pada polling berikutnya
    }
  }

  // Lunas: hentikan polling lalu tutup sheet; pemanggil melanjutkan ke e-tiket.
  void _tuntaskan() {
    _poll?.cancel();
    Navigator.pop(context, true);
  }

  // Tombol "Saya Sudah Bayar" (hanya mode simulasi backend): minta server menandai lunas.
  Future<void> _sudahBayar() async {
    if (_confirming || _pay.id.isEmpty) return;
    setState(() {
      _confirming = true;
      _galat = null;
    });
    try {
      final p = await PaymentRepository.instance.simulatePayment(_pay.id);
      if (!mounted) return;
      setState(() {
        _pay = p;
        _confirming = false;
      });
      if (p.selesai) _tuntaskan();
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() => _confirming = false);
      // NOT_FOUND di sini berarti server menolak konfirmasi simulasi (ALLOW_SIMULATE_PAY mati),
      // bukan tiketnya hilang. Pesan tampil di dalam sheet: SnackBar halaman tertutup sheet ini,
      // sehingga dulu tidak terlihat lalu mengantre dan baru muncul setelah sheet ditutup.
      setState(() {
        _galat = e.code == 'NOT_FOUND'
            ? 'Konfirmasi bayar simulasi sedang dimatikan di server. Tiket belum lunas.'
            : e.message;
      });
    }
  }

  // Teks QR untuk dipindai; bila server hanya mengirim URL gambar, tampilkan gambar itu.
  Widget _qr() {
    final q = _pay.qrString;
    if (q != null && q.isNotEmpty) {
      return QrImageView(
        data: q,
        size: 190,
        eyeStyle: const QrEyeStyle(
          eyeShape: QrEyeShape.square,
          color: AppColors.ink,
        ),
        dataModuleStyle: const QrDataModuleStyle(
          dataModuleShape: QrDataModuleShape.square,
          color: AppColors.ink,
        ),
      );
    }
    final url = _pay.qrUrl;
    if (url != null && url.isNotEmpty) {
      return ClipRRect(
        borderRadius: BorderRadius.circular(12),
        child: Image.network(url, width: 190, height: 190, fit: BoxFit.cover),
      );
    }
    // Cadangan: QR kode tiket, sama dengan yang di scan petugas.
    return QrImageView(
      data: widget.ticket.code,
      size: 190,
      eyeStyle: const QrEyeStyle(
        eyeShape: QrEyeShape.square,
        color: AppColors.ink,
      ),
      dataModuleStyle: const QrDataModuleStyle(
        dataModuleShape: QrDataModuleShape.square,
        color: AppColors.ink,
      ),
    );
  }

  // Pesan ketika pembayaran tidak bisa dilanjutkan (expired, failed, cancelled).
  String get _pesanAkhir => switch (_pay.status) {
    'expired' => 'Batas waktu pembayaran habis.',
    'failed' => 'Pembayaran gagal diproses.',
    _ => 'Pembayaran dibatalkan.',
  };

  @override
  Widget build(BuildContext context) {
    final tutup = _pay.tutup;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          'Bayar dengan QRIS',
          textAlign: TextAlign.center,
          style: AppText.display(22),
        ),
        const SizedBox(height: 4),
        const Text(
          'Scan dengan aplikasi bank atau e-wallet.',
          textAlign: TextAlign.center,
          style: AppText.footnote,
        ),
        const SizedBox(height: 18),
        Center(
          child: Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(22),
              border: Border.all(color: AppColors.line),
            ),
            // Package qr_flutter: membuat gambar QR dari teks QRIS asli dari server (warna Ink sesuai palet).
            child: Opacity(opacity: tutup ? .45 : 1, child: _qr()),
          ),
        ),
        const SizedBox(height: 14),
        Text(
          rupiah(_pay.amount),
          textAlign: TextAlign.center,
          style: AppText.hero(34),
        ),
        const SizedBox(height: 14),
        if (tutup) ...[
          Text(
            _pesanAkhir,
            textAlign: TextAlign.center,
            style: AppText.subheadline.copyWith(
              color: AppColors.coral,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            'Tiket sudah tercatat. Cek statusnya lagi lewat Riwayat.',
            textAlign: TextAlign.center,
            style: AppText.footnote,
          ),
        ] else ...[
          // Indikator menunggu: mode sungguhan tetap di sini sampai pembayaran terkonfirmasi server.
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const SizedBox(
                width: 14,
                height: 14,
                child: CircularProgressIndicator(
                  strokeWidth: 2,
                  color: AppColors.leaf,
                ),
              ),
              const SizedBox(width: 10),
              Text('Menunggu pembayaran...', style: AppText.subheadline),
            ],
          ),
          if (_galat != null) ...[
            const SizedBox(height: 8),
            Text(
              _galat!,
              textAlign: TextAlign.center,
              style: AppText.footnote.copyWith(
                color: AppColors.coral,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
          if (!_pay.simulasi && (_pay.qrUrl?.isNotEmpty ?? false)) ...[
            const SizedBox(height: 4),
            Center(
              child: TextButton.icon(
                style: TextButton.styleFrom(foregroundColor: AppColors.forest),
                onPressed: () => _salinLinkQr(_pay.qrUrl!),
                icon: Icon(
                  _disalin ? Icons.check_rounded : Icons.copy_rounded,
                  size: 16,
                ),
                label: Text(
                  _disalin ? 'Link gambar QR disalin' : 'Salin link gambar QR',
                ),
              ),
            ),
          ],
        ],
        const SizedBox(height: 20),
        if (tutup) ...[
          PrimaryButton(
            label: 'Tutup',
            onPressed: () => Navigator.pop(context, false),
          ),
        ] else ...[
          // [P5 Navigator.pop] Tombol simulasi (mode uji backend) menandai lunas lalu menutup sheet.
          if (_pay.simulasi)
            PrimaryButton(
              label: 'Saya Sudah Bayar',
              onPressed: _sudahBayar,
              loading: _confirming,
            ),
          const SizedBox(height: 4),
          PressScale(
            child: TextButton(
              style: TextButton.styleFrom(
                foregroundColor: AppColors.abu,
                minimumSize: const Size.fromHeight(44),
              ),
              onPressed: () => Navigator.pop(context, false),
              child: const Text(
                'Batal',
                style: TextStyle(fontWeight: FontWeight.w600, fontSize: 17),
              ),
            ),
          ),
        ],
      ],
    );
  }
}
