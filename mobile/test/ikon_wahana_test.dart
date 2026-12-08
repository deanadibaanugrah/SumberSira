import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sumber_sira/models/wahana.dart';
import 'package:sumber_sira/widgets/ikon_wahana.dart';
import 'package:sumber_sira/widgets/ikon_wahana_data.dart';
import 'package:sumber_sira/widgets/ride_icon.dart';

// Ikon wahana di aplikasi harus sama dengan pilihan admin di web (src/lib/ikon-wahana.ts).
void main() {
  test('kunci dan id wahana yang sudah ada tetap terbaca', () {
    const harapan = {
      'ring': 'ring',
      'ban-kecil': 'ring',
      'ban-besar': 'ring-big',
      'loker': 'locker',
      'locker': 'locker',
      'bebek-gayung': 'duck',
      'flying-fox': 'flyingfox',
      'flyingfox': 'flyingfox',
      'kereta-sawah': 'train',
      'komedi-putar': 'carousel',
      'atv': 'atv',
      'sepeda': 'sepeda',
    };
    harapan.forEach((nilai, key) => expect(cariIkon(nilai)?.key, key));
    expect(cariIkon('paintball'), isNull);
    expect(cariIkon(''), isNull);
  });

  test('saran ikon sama dengan versi web', () {
    expect(saranIkon('Sepeda').first.key, 'sepeda');
    expect([for (final i in saranIkon('Sepeda Air')) i.key], ['duck', 'sepeda']);
    expect(saranIkon('Flying Fox Sungai').first.key, 'flyingfox');
    expect(saranIkon('Banana'), isEmpty);
  });

  test('semua jalur bisa dibaca dan tetap di dalam kanvas 24x24', () {
    for (final ikon in daftarIkonWahana) {
      for (final e in ikon.elemen.where((e) => e.jenis == JenisElemen.jalur)) {
        final kotak = jalurDariSvg(e.d).getBounds();
        expect(kotak.left >= -0.01 && kotak.top >= -0.01, isTrue, reason: ikon.key);
        expect(kotak.right <= 24.01 && kotak.bottom <= 24.01, isTrue, reason: ikon.key);
      }
    }
  });

  test('model membaca kunci ikon dari backend', () {
    final w = Wahana.fromJson({
      'id': 'sepeda',
      'name': 'Sepeda',
      'category': 'Sewa Alat',
      'price': 10000,
      'icon': 'sepeda',
    });
    expect(w.ikon, 'sepeda');
  });

  testWidgets('RideIcon memakai ikon pilihan admin, lalu id, lalu nama', (tester) async {
    Future<String?> labelDari(RideIcon w) async {
      await tester.pumpWidget(MaterialApp(home: Center(child: w)));
      return tester.getSemantics(find.byType(RideIcon)).label;
    }

    expect(await labelDari(const RideIcon(ikon: 'sepeda', id: 'komedi-putar')), 'Sepeda');
    expect(await labelDari(const RideIcon(ikon: '', id: 'flying-fox')), 'Flying Fox');
    expect(await labelDari(const RideIcon(ikon: 'xyz', nama: 'Sewa Tikar')), 'Tikar');
    expect(await labelDari(const RideIcon(ikon: 'xyz', nama: 'Paintball')), 'Lainnya');
  });
}
