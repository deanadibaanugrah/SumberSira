import 'dart:ui' as ui;

import 'package:flutter/cupertino.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart' show DateFormat;
import 'package:qr_flutter/qr_flutter.dart';
import 'package:share_plus/share_plus.dart';

import '../theme/app_theme.dart';
import 'common.dart';
import 'logo_mark.dart';

// Struk pembayaran berbentuk gambar (PNG), seperti bukti transfer yang diunduh dari mobile banking.
// Isinya disusun dari data tiket atau booking yang sudah dibaca dari server, digambar di luar layar,
// lalu dibuka di menu bagikan sistem: pengunjung tinggal memilih WhatsApp, atau menyimpannya ke galeri.
// Di browser yang tidak mendukung menu bagikan, gambar langsung diunduh.

class StrukData {
  const StrukData({
    required this.jenis,
    required this.judul,
    required this.kode,
    required this.nominal,
    required this.baris,
    required this.namaFile,
    required this.pesan,
    this.rincian = const [],
    this.qr,
    this.catatanQr = '',
    this.lunas = true,
  });

  // Jenis dokumen di pojok kanan atas, mis. "E-Tiket Masuk" atau "Invoice Sewa & Wahana".
  final String jenis;
  // Judul status besar, mis. "Pembayaran Berhasil".
  final String judul;
  final String kode;
  // Total yang sudah diformat, mis. "Rp45.000".
  final String nominal;
  // Detail pesanan (label, isi).
  final List<(String, String)> baris;
  // Rincian item berbayar (nama item, subtotal). Kosong untuk e-tiket.
  final List<(String, String)> rincian;
  // Isi QR yang di scan petugas. Null bila struk tidak perlu QR.
  final String? qr;
  final String catatanQr;
  // Nama file gambar dan teks yang ikut terkirim bersama gambar.
  final String namaFile;
  final String pesan;
  // false = belum lunas (tunai dibayar di loket): ikon jam, bukan centang.
  final bool lunas;
}

// Menyamarkan nomor WhatsApp di struk karena gambar mudah diteruskan ke orang lain: 0812****7912.
String samarkanNomor(String nomor) {
  final d = nomor.replaceAll(RegExp(r'\D'), '');
  if (d.length < 8) return nomor;
  return '${d.substring(0, 4)}${'*' * (d.length - 8)}${d.substring(d.length - 4)}';
}

// Lebar struk dalam titik logis. Digambar 3x supaya gambarnya 1080 piksel, tajam di layar HP.
const _lebar = 360.0;
const _skala = 3.0;
const _latar = Color(0xFFEFF3F0);

// Tampilan struk. Dipakai hanya untuk digambar menjadi PNG, tidak ditampilkan di layar.
class StrukGambar extends StatelessWidget {
  const StrukGambar({super.key, required this.data, required this.dibuat});

  final StrukData data;
  final DateTime dibuat;

  @override
  Widget build(BuildContext context) {
    final label = AppText.footnote;
    final isi = AppText.subheadline.copyWith(
      color: AppColors.ink,
      fontWeight: FontWeight.w600,
    );
    return ColoredBox(
      color: _latar,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(18, 20, 18, 18),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Kepala: logo, nama tempat, dan jenis dokumen.
            Row(
              children: [
                const LogoDiam(size: 38),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Sumber Sira', style: AppText.display(18)),
                      Text('Desa Putukrejo, Malang', style: AppText.caption),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 5,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.forest,
                    borderRadius: BorderRadius.circular(99),
                  ),
                  child: Text(
                    data.jenis,
                    style: AppText.caption.copyWith(color: Colors.white),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            // Kartu putih: status, nominal, rincian, lalu QR.
            DecoratedBox(
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(24),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 24, 20, 14),
                    child: Column(
                      children: [
                        Container(
                          width: 52,
                          height: 52,
                          decoration: BoxDecoration(
                            color: data.lunas
                                ? AppColors.leaf12
                                : AppColors.abuMuda,
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            data.lunas
                                ? CupertinoIcons.checkmark_alt
                                : CupertinoIcons.clock,
                            size: 28,
                            color: data.lunas ? AppColors.leaf : AppColors.abu,
                          ),
                        ),
                        const SizedBox(height: 12),
                        Text(
                          data.judul,
                          textAlign: TextAlign.center,
                          style: AppText.headline,
                        ),
                        const SizedBox(height: 8),
                        Text(
                          data.nominal,
                          textAlign: TextAlign.center,
                          style: AppText.hero(32),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          data.kode,
                          textAlign: TextAlign.center,
                          style: AppText.number(14, color: AppColors.abu),
                        ),
                      ],
                    ),
                  ),
                  const TicketDivider(notch: _latar),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 6, 20, 8),
                    child: Column(
                      children: [
                        for (final (l, v) in data.baris)
                          _Baris(l, v, label: label, isi: isi),
                        if (data.rincian.isNotEmpty) ...[
                          const SizedBox(height: 6),
                          Container(height: 1, color: AppColors.line),
                          const SizedBox(height: 6),
                          for (final (l, v) in data.rincian)
                            _Baris(l, v, label: label, isi: isi, item: true),
                        ],
                        const SizedBox(height: 6),
                        Container(height: 1, color: AppColors.line),
                        _Baris(
                          'Total',
                          data.nominal,
                          label: AppText.subheadline.copyWith(
                            color: AppColors.ink,
                            fontWeight: FontWeight.w600,
                          ),
                          isi: AppText.hero(20),
                        ),
                      ],
                    ),
                  ),
                  if (data.qr != null) ...[
                    const TicketDivider(notch: _latar),
                    Padding(
                      padding: const EdgeInsets.fromLTRB(20, 6, 20, 22),
                      child: Column(
                        children: [
                          QrImageView(
                            data: data.qr!,
                            size: 150,
                            padding: EdgeInsets.zero,
                            eyeStyle: const QrEyeStyle(
                              eyeShape: QrEyeShape.square,
                              color: AppColors.ink,
                            ),
                            dataModuleStyle: const QrDataModuleStyle(
                              dataModuleShape: QrDataModuleShape.square,
                              color: AppColors.ink,
                            ),
                          ),
                          const SizedBox(height: 10),
                          Text(
                            data.catatanQr,
                            textAlign: TextAlign.center,
                            style: AppText.footnote,
                          ),
                        ],
                      ),
                    ),
                  ],
                ],
              ),
            ),
            const SizedBox(height: 14),
            Text(
              'Struk ini dibuat otomatis oleh aplikasi Sumber Sira dari data server dan sah sebagai bukti pembayaran.',
              textAlign: TextAlign.center,
              style: AppText.caption,
            ),
            const SizedBox(height: 4),
            Text(
              'Dibuat ${DateFormat('d MMM yyyy, HH.mm', 'id_ID').format(dibuat)}',
              textAlign: TextAlign.center,
              style: AppText.caption,
            ),
          ],
        ),
      ),
    );
  }
}

// Satu baris label dan isi. Baris detail memberi ruang lebih ke isi (mis. tanggal panjang),
// baris rincian item memberi ruang lebih ke nama item karena harganya pendek.
class _Baris extends StatelessWidget {
  const _Baris(
    this.l,
    this.v, {
    required this.label,
    required this.isi,
    this.item = false,
  });

  final String l;
  final String v;
  final TextStyle label;
  final TextStyle isi;
  final bool item;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 6),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.center,
      children: item
          ? [
              Expanded(child: Text(l, style: label)),
              const SizedBox(width: 16),
              Text(v, style: isi),
            ]
          : [
              Text(l, style: label),
              const SizedBox(width: 16),
              Expanded(
                child: Text(v, textAlign: TextAlign.right, style: isi),
              ),
            ],
    ),
  );
}

// Menggambar struk menjadi PNG tanpa menampilkannya di layar: pohon widget kecil dibangun sendiri
// (BuildOwner dan PipelineOwner terpisah), di-layout dengan lebar tetap, lalu dipotret lewat RepaintBoundary.
Future<Uint8List> gambarStruk(
  BuildContext context,
  StrukData data, {
  DateTime? dibuat,
}) async {
  final view = View.of(context);
  final tema = Theme.of(context);
  final teks = DefaultTextStyle.of(context).style;
  // Huruf dari Google Fonts dimuat dulu supaya teks di gambar tidak memakai huruf cadangan.
  // Bila gagal (mis. HP sedang offline), struk tetap dibuat dengan huruf bawaan.
  try {
    await GoogleFonts.pendingFonts([
      AppText.display(18),
      AppText.hero(32),
      GoogleFonts.inter(fontWeight: FontWeight.w400),
      GoogleFonts.inter(fontWeight: FontWeight.w500),
      GoogleFonts.inter(fontWeight: FontWeight.w600),
    ]).timeout(const Duration(seconds: 5));
  } catch (e) {
    debugPrint('huruf struk belum termuat: $e');
  }

  final boundary = RenderRepaintBoundary();
  final renderView = RenderView(
    view: view,
    child: boundary,
    // Lebar tetap, tinggi mengikuti isi struk.
    configuration: const ViewConfiguration(
      logicalConstraints: BoxConstraints(
        minWidth: _lebar,
        maxWidth: _lebar,
        maxHeight: 4000,
      ),
    ),
  );
  final pipeline = PipelineOwner()..rootNode = renderView;
  renderView.prepareInitialFrame();
  final fokus = FocusManager();
  final pembangun = BuildOwner(focusManager: fokus);
  final akar = RenderObjectToWidgetAdapter<RenderBox>(
    container: boundary,
    child: MediaQuery(
      data: const MediaQueryData(
        size: Size(_lebar, 4000),
        textScaler: TextScaler.noScaling,
      ),
      child: Theme(
        data: tema,
        child: Directionality(
          textDirection: TextDirection.ltr,
          child: DefaultTextStyle(
            style: teks.copyWith(decoration: TextDecoration.none),
            child: StrukGambar(data: data, dibuat: dibuat ?? DateTime.now()),
          ),
        ),
      ),
    ),
  ).attachToRenderTree(pembangun);

  try {
    pembangun.buildScope(akar);
    pembangun.finalizeTree();
    pipeline.flushLayout();
    pipeline.flushCompositingBits();
    pipeline.flushPaint();
    final gambar = await boundary.toImage(pixelRatio: _skala);
    final png = await gambar.toByteData(format: ui.ImageByteFormat.png);
    gambar.dispose();
    if (png == null) throw StateError('gambar struk kosong');
    return png.buffer.asUint8List();
  } finally {
    // Melepas pohon widget di luar layar supaya tidak tertinggal di memori.
    RenderObjectToWidgetAdapter<RenderBox>(container: boundary)
        .attachToRenderTree(pembangun, akar);
    pembangun.buildScope(akar);
    pembangun.finalizeTree();
    fokus.dispose();
    pipeline
      ..rootNode = null
      ..dispose();
  }
}

// Menggambar struk lalu membuka menu bagikan sistem (pilih WhatsApp, atau simpan gambar).
// Di browser tanpa dukungan bagikan file, share_plus mengunduh gambarnya sebagai gantinya.
Future<void> bagikanStruk(BuildContext context, StrukData data) async {
  final messenger = ScaffoldMessenger.of(context);
  try {
    final png = await gambarStruk(context, data);
    await SharePlus.instance.share(
      ShareParams(
        files: [
          XFile.fromData(png, mimeType: 'image/png', name: data.namaFile),
        ],
        fileNameOverrides: [data.namaFile],
        text: data.pesan,
      ),
    );
  } catch (e) {
    debugPrint('bagikan struk gagal: $e');
    messenger.showSnackBar(
      const SnackBar(
        content: Text('Gambar struk belum bisa dibuat. Coba lagi.'),
      ),
    );
  }
}
