import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:sumber_sira/widgets/struk.dart';

// Lebar dan tinggi gambar PNG dibaca dari header IHDR (byte 16 sampai 23).
(int, int) ukuranPng(Uint8List png) {
  final d = ByteData.sublistView(png);
  return (d.getUint32(16), d.getUint32(20));
}

void main() {
  setUpAll(() async {
    await initializeDateFormatting('id_ID');
    // Di tes tidak ada internet: huruf Google Fonts tidak diunduh, struk memakai huruf bawaan tes.
    GoogleFonts.config.allowRuntimeFetching = false;
  });

  test('nomor WhatsApp di struk disamarkan', () {
    expect(samarkanNomor('081266767912'), '0812****7912');
    expect(samarkanNomor('0812-3456-789'), '0812***6789');
    expect(samarkanNomor('12345'), '12345');
  });

  testWidgets('struk invoice digambar menjadi PNG selebar 1080 piksel', (
    tester,
  ) async {
    late BuildContext ctx;
    await tester.pumpWidget(
      MaterialApp(
        home: Builder(
          builder: (c) {
            ctx = c;
            return const SizedBox();
          },
        ),
      ),
    );
    const data = StrukData(
      jenis: 'Invoice Sewa',
      judul: 'Pembayaran Berhasil',
      kode: 'SS-20261209-001',
      nominal: 'Rp45.000',
      baris: [('Nama Pemesan', 'Ryota'), ('WhatsApp', '0812****7912')],
      rincian: [('2x Ban Besar', 'Rp30.000'), ('1x ATV', 'Rp15.000')],
      qr: 'SS-20261209-001',
      catatanQr: 'Tunjukkan QR ini di pintu masuk.',
      namaFile: 'Invoice-Sumber-Sira-SS-20261209-001.png',
      pesan: 'Invoice Sumber Sira',
    );
    // Galat "huruf Google Fonts tidak ada" dari google_fonts diabaikan (di tes memang tidak diunduh);
    // galat lain tetap menggagalkan tes.
    final png = (await tester.runAsync(() {
      final hasil = Completer<Uint8List>();
      runZonedGuarded(
        () async => hasil.complete(
          await gambarStruk(ctx, data, dibuat: DateTime(2026, 12, 9, 9, 30)),
        ),
        (e, s) {
          if (e.toString().contains('allowRuntimeFetching')) return;
          if (!hasil.isCompleted) hasil.completeError(e, s);
        },
      );
      return hasil.future;
    }))!;
    // Tanda tangan PNG: 89 50 4E 47.
    expect(png.sublist(0, 4), [0x89, 0x50, 0x4E, 0x47]);
    final (lebar, tinggi) = ukuranPng(png);
    expect(lebar, 1080);
    expect(tinggi, greaterThan(1200));
    final simpan = Platform.environment['STRUK_PNG'];
    if (simpan != null) File(simpan).writeAsBytesSync(png);
  });
}
