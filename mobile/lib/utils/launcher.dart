import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

// [P6 Plugin url_launcher] Meminta sistem membuka tautan di aplikasi lain (Google Maps, WhatsApp, browser).
// Kalau gagal, tampilkan pesan di SnackBar.
Future<void> bukaTautan(BuildContext context, String url) async {
  var ok = false;
  try {
    ok = await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
  } catch (_) {
    ok = false;
  }
  if (!ok && context.mounted) {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Tautan tidak bisa dibuka di perangkat ini.'),
      ),
    );
  }
}
