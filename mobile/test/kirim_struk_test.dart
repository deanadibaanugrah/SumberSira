import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:sumber_sira/data/api_client.dart';
import 'package:sumber_sira/widgets/kirim_struk.dart';
import 'package:sumber_sira/widgets/struk.dart';

StrukData _struk() => const StrukData(
  jenis: 'E-Tiket Masuk',
  judul: 'Pembayaran Berhasil',
  kode: 'TK-1249',
  nominal: 'Rp28.000',
  baris: [('Nama', 'Dean')],
  qr: 'TK-1249',
  catatanQr: 'Tunjukkan QR ini ke petugas di pintu masuk.',
  namaFile: 'E-Tiket-Sumber-Sira-TK-1249.png',
  pesan: 'E-Tiket Sumber Sira TK-1249.',
);

Widget _layar({required bool tersimpan}) => MaterialApp(
  home: Scaffold(
    body: KirimStrukWa(
      namaDok: 'E-Tiket',
      perintah: 'TIKET TK-1249',
      nomorPemesan: '081200001111',
      tersimpan: tersimpan,
      struk: _struk,
    ),
  ),
);

void main() {
  setUpAll(() => GoogleFonts.config.allowRuntimeFetching = false);

  testWidgets(
    'bot aktif: tombol membuka chat bot dan gambar tetap bisa disimpan',
    (tester) async {
      ApiClient.nomorBotUntukTes = '15551234567';
      await tester.pumpWidget(_layar(tersimpan: true));
      await tester.pumpAndSettle();
      expect(find.text('Kirim E-Tiket ke WhatsApp'), findsOneWidget);
      expect(find.text('Simpan sebagai gambar'), findsOneWidget);
      expect(
        find.textContaining('dibalas otomatis sebagai gambar'),
        findsOneWidget,
      );
    },
  );

  testWidgets(
    'bot aktif tapi tiket belum tersimpan di server: pakai menu bagikan',
    (tester) async {
      ApiClient.nomorBotUntukTes = '15551234567';
      await tester.pumpWidget(_layar(tersimpan: false));
      await tester.pumpAndSettle();
      expect(find.text('Simpan sebagai gambar'), findsNothing);
      expect(find.textContaining('menu bagikan'), findsOneWidget);
    },
  );

  testWidgets('bot mati: pakai menu bagikan', (tester) async {
    ApiClient.nomorBotUntukTes = null;
    await tester.pumpWidget(_layar(tersimpan: true));
    await tester.pumpAndSettle();
    expect(find.text('Kirim E-Tiket ke WhatsApp'), findsOneWidget);
    expect(find.text('Simpan sebagai gambar'), findsNothing);
    expect(find.textContaining('menu bagikan'), findsOneWidget);
  });
}
