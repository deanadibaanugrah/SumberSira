import 'dart:ui';

import 'ikon_wahana_data.dart';

// Ikon wahana dan alat sewa, sama dengan web admin (src/lib/ikon-wahana.ts).
// Data gambarnya ada di ikon_wahana_data.dart (dibuat otomatis); file ini berisi
// bentuk datanya, pencarian ikon dari kunci/nama, dan pembaca jalur SVG sederhana.

enum JenisElemen { jalur, lingkaran, lingkaranPenuh, kotak, elips }

// Satu bagian gambar di kanvas 24x24. n berisi angka sesuai jenisnya:
// lingkaran [cx, cy, r], kotak [x, y, lebar, tinggi, rx], elips [cx, cy, rx, ry].
class ElemenIkon {
  const ElemenIkon.jalur(this.d) : jenis = JenisElemen.jalur, n = const [];
  const ElemenIkon.lingkaran(this.n) : jenis = JenisElemen.lingkaran, d = '';
  const ElemenIkon.lingkaranPenuh(this.n)
    : jenis = JenisElemen.lingkaranPenuh,
      d = '';
  const ElemenIkon.kotak(this.n) : jenis = JenisElemen.kotak, d = '';
  const ElemenIkon.elips(this.n) : jenis = JenisElemen.elips, d = '';

  final JenisElemen jenis;
  final String d;
  final List<double> n;
}

class IkonWahana {
  const IkonWahana({
    required this.key,
    required this.label,
    required this.grup,
    required this.kata,
    this.alias = const [],
    required this.elemen,
  });

  final String key;
  final String label;
  final String grup;
  final List<String> kata;
  final List<String> alias;
  final List<ElemenIkon> elemen;
}

final Map<String, IkonWahana> _perKunci = () {
  final peta = <String, IkonWahana>{};
  for (final ikon in daftarIkonWahana) {
    peta[ikon.key] = ikon;
    for (final a in ikon.alias) {
      peta.putIfAbsent(a, () => ikon);
    }
  }
  return peta;
}();

final IkonWahana ikonCadangan = _perKunci['tiket']!;

String _rapikan(String s) =>
    s.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]+'), ' ').trim();

// Saran ikon dari nama wahana, urut dari kata kunci terpanjang yang cocok
// ("Sepeda Air" memilih bebek gayung, bukan sepeda). Kata kunci harus cocok per kata utuh.
List<IkonWahana> saranIkon(String nama, {int maks = 3}) {
  final teks = ' ${_rapikan(nama)} ';
  if (teks.trim().isEmpty) return const [];
  final skor = <(int, int, IkonWahana)>[];
  for (var urut = 0; urut < daftarIkonWahana.length; urut++) {
    final ikon = daftarIkonWahana[urut];
    var terbaik = 0;
    for (final kata in ikon.kata) {
      final k = _rapikan(kata);
      if (k.isNotEmpty && teks.contains(' $k ') && k.length > terbaik) {
        terbaik = k.length;
      }
    }
    if (terbaik > 0) skor.add((terbaik, urut, ikon));
  }
  // Urutan asli dipakai sebagai penentu bila panjangnya sama (sama seperti versi web).
  skor.sort((a, b) => a.$1 != b.$1 ? b.$1 - a.$1 : a.$2 - b.$2);
  return [for (final s in skor.take(maks)) s.$3];
}

// Cari ikon dari kunci tersimpan, id wahana, atau nama. Null bila tidak ada yang cocok.
IkonWahana? cariIkon(String? nilai) {
  final kunci = (nilai ?? '').trim().toLowerCase();
  if (kunci.isEmpty) return null;
  final langsung = _perKunci[kunci];
  if (langsung != null) return langsung;
  final saran = saranIkon(kunci.replaceAll('-', ' '), maks: 1);
  return saran.isEmpty ? null : saran.first;
}

final RegExp _token = RegExp(r'[MLHVCQTAZ]|-?(?:\d+\.?\d*|\.\d+)');
final Map<String, Path> _simpananJalur = {};

// Mengubah atribut d SVG (perintah huruf besar M L H V C Q T A Z) menjadi Path Flutter.
Path jalurDariSvg(String d) => _simpananJalur.putIfAbsent(d, () {
  final t = [for (final m in _token.allMatches(d)) m.group(0)!];
  final path = Path();
  var i = 0;
  var perintah = '';
  double x = 0, y = 0, awalX = 0, awalY = 0, kendaliX = 0, kendaliY = 0;
  double n() => double.parse(t[i++]);
  bool huruf(String s) => s.length == 1 && 'MLHVCQTAZ'.contains(s);

  while (i < t.length) {
    if (huruf(t[i])) perintah = t[i++];
    switch (perintah) {
      case 'M':
        x = awalX = n();
        y = awalY = n();
        path.moveTo(x, y);
        perintah = 'L';
      case 'L':
        x = n();
        y = n();
        path.lineTo(x, y);
      case 'H':
        x = n();
        path.lineTo(x, y);
      case 'V':
        y = n();
        path.lineTo(x, y);
      case 'C':
        final a = [n(), n(), n(), n(), n(), n()];
        path.cubicTo(a[0], a[1], a[2], a[3], a[4], a[5]);
        x = a[4];
        y = a[5];
      case 'Q':
        kendaliX = n();
        kendaliY = n();
        x = n();
        y = n();
        path.quadraticBezierTo(kendaliX, kendaliY, x, y);
        continue;
      case 'T':
        kendaliX = 2 * x - kendaliX;
        kendaliY = 2 * y - kendaliY;
        x = n();
        y = n();
        path.quadraticBezierTo(kendaliX, kendaliY, x, y);
        continue;
      case 'A':
        final rx = n(), ry = n(), putar = n(), besar = n(), searah = n();
        x = n();
        y = n();
        path.arcToPoint(
          Offset(x, y),
          radius: Radius.elliptical(rx, ry),
          rotation: putar,
          largeArc: besar != 0,
          clockwise: searah != 0,
        );
      case 'Z':
        path.close();
        x = awalX;
        y = awalY;
      default:
        throw FormatException('Perintah jalur tidak dikenal', d, i);
    }
    // Selain Q dan T, titik kendali kurva ikut titik terakhir (aturan SVG untuk T).
    kendaliX = x;
    kendaliY = y;
  }
  return path;
});
