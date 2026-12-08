import 'package:flutter/material.dart';

import '../theme/app_theme.dart';
import 'ikon_wahana.dart';

// Ikon wahana di daftar Sewa & Wahana. Gambarnya sama dengan yang dipilih admin di web
// (src/lib/ikon-wahana.ts): dicari dari kunci ikon dulu, lalu id wahana, lalu namanya.
class RideIcon extends StatelessWidget {
  const RideIcon({
    super.key,
    required this.ikon,
    this.id = '',
    this.nama = '',
    this.size = 20,
    this.color = AppColors.leaf,
  });

  final String ikon;
  final String id;
  final String nama;
  final double size;
  final Color color;

  IkonWahana get gambar =>
      cariIkon(ikon) ?? cariIkon(id) ?? cariIkon(nama) ?? ikonCadangan;

  @override
  Widget build(BuildContext context) {
    final g = gambar;
    return Semantics(
      label: g.label,
      excludeSemantics: true,
      child: CustomPaint(
        size: Size.square(size),
        painter: _IkonPainter(g, color),
      ),
    );
  }
}

class _IkonPainter extends CustomPainter {
  const _IkonPainter(this.ikon, this.color);

  final IkonWahana ikon;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final garis = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.75
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..isAntiAlias = true;
    final isi = Paint()
      ..color = color
      ..style = PaintingStyle.fill
      ..isAntiAlias = true;

    canvas.save();
    canvas.scale(size.width / 24, size.height / 24);
    for (final e in ikon.elemen) {
      final n = e.n;
      switch (e.jenis) {
        case JenisElemen.jalur:
          canvas.drawPath(jalurDariSvg(e.d), garis);
        case JenisElemen.lingkaran:
          canvas.drawCircle(Offset(n[0], n[1]), n[2], garis);
        case JenisElemen.lingkaranPenuh:
          canvas.drawCircle(Offset(n[0], n[1]), n[2], isi);
        case JenisElemen.kotak:
          canvas.drawRRect(
            RRect.fromRectAndRadius(
              Rect.fromLTWH(n[0], n[1], n[2], n[3]),
              Radius.circular(n[4]),
            ),
            garis,
          );
        case JenisElemen.elips:
          canvas.drawOval(
            Rect.fromCenter(
              center: Offset(n[0], n[1]),
              width: n[2] * 2,
              height: n[3] * 2,
            ),
            garis,
          );
      }
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_IkonPainter old) =>
      old.ikon.key != ikon.key || old.color != color;
}
