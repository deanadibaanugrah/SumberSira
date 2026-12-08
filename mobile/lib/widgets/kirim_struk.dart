import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';

import '../data/api_client.dart';
import '../theme/app_theme.dart';
import '../utils/launcher.dart';
import 'common.dart';
import 'struk.dart';

// Tombol mengirim e-tiket atau invoice ke WhatsApp pengunjung.
//
// Bila bot WhatsApp Sumber Sira aktif di server, tombol membuka chat ke nomor resmi dengan pesan
// "TIKET TK-1249" yang sudah terisi. Pengunjung cukup menekan kirim, lalu bot membalas gambar struk
// ke chat itu. Gambarnya dibuat server dari data asli, jadi tersimpan di WhatsApp pengunjung sendiri.
// Bila bot belum aktif (atau data belum tersimpan di server), gambar dibuat di HP lalu dibagikan
// lewat menu bagikan seperti sebelumnya.
class KirimStrukWa extends StatefulWidget {
  const KirimStrukWa({
    super.key,
    required this.namaDok,
    required this.perintah,
    required this.nomorPemesan,
    required this.tersimpan,
    required this.struk,
  });

  // "E-Tiket" atau "Invoice".
  final String namaDok;
  // Pesan yang terisi di chat bot, mis. "TIKET TK-1249".
  final String perintah;
  final String nomorPemesan;
  // True bila data tercatat di server; bot hanya bisa mengirim data yang ada di server.
  final bool tersimpan;
  final StrukData Function() struk;

  @override
  State<KirimStrukWa> createState() => _KirimStrukWaState();
}

class _KirimStrukWaState extends State<KirimStrukWa> {
  String? _nomorBot;
  // True selama gambar dibuat di HP, supaya tombol tidak ditekan dua kali.
  bool _membuatGambar = false;

  @override
  void initState() {
    super.initState();
    ApiClient.nomorBotWa().then((nomor) {
      if (mounted && nomor != null) setState(() => _nomorBot = nomor);
    });
  }

  void _bukaBot() => bukaTautan(
    context,
    'https://wa.me/$_nomorBot?text=${Uri.encodeComponent(widget.perintah)}',
  );

  Future<void> _bagikanGambar() async {
    if (_membuatGambar) return;
    setState(() => _membuatGambar = true);
    await bagikanStruk(context, widget.struk());
    if (mounted) setState(() => _membuatGambar = false);
  }

  @override
  Widget build(BuildContext context) {
    final dok = widget.namaDok.toLowerCase();
    if (_nomorBot == null || !widget.tersimpan) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TintedButton(
            label: _membuatGambar
                ? 'Membuat gambar...'
                : 'Kirim ${widget.namaDok} ke WhatsApp',
            icon: CupertinoIcons.square_arrow_up,
            onPressed: _membuatGambar ? null : _bagikanGambar,
          ),
          const SizedBox(height: 8),
          Text(
            '${widget.namaDok} dikirim sebagai gambar. Pilih WhatsApp di menu bagikan, atau simpan ke galeri. Riwayatnya tersimpan di nomor ${widget.nomorPemesan}.',
            textAlign: TextAlign.center,
            style: AppText.footnote,
          ),
        ],
      );
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        TintedButton(
          label: 'Kirim ${widget.namaDok} ke WhatsApp',
          icon: CupertinoIcons.chat_bubble_text,
          onPressed: _bukaBot,
        ),
        const SizedBox(height: 8),
        Text(
          'WhatsApp terbuka ke nomor resmi Sumber Sira dengan kode yang sudah terisi. Tekan kirim dari nomor ${widget.nomorPemesan}, lalu $dok dibalas otomatis sebagai gambar.',
          textAlign: TextAlign.center,
          style: AppText.footnote,
        ),
        const SizedBox(height: 4),
        Center(
          child: TextButton.icon(
            style: TextButton.styleFrom(
              foregroundColor: AppColors.forest,
              textStyle: AppText.subheadline,
              minimumSize: const Size(44, 44),
            ),
            onPressed: _membuatGambar ? null : _bagikanGambar,
            icon: const Icon(CupertinoIcons.arrow_down_to_line, size: 18),
            label: Text(
              _membuatGambar ? 'Membuat gambar...' : 'Simpan sebagai gambar',
            ),
          ),
        ),
      ],
    );
  }
}
