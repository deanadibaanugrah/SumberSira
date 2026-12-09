import 'package:flutter/foundation.dart';

import '../../../data/api_client.dart';
import '../../../models/live.dart';
import '../repository/chat_repository.dart';

// Satu pesan di kotak chat. fromBot true = balasan Tanya Sira, false = pertanyaan pengunjung.
class ChatMessage {
  const ChatMessage({
    required this.fromBot,
    required this.text,
    this.source = '',
  });

  final bool fromBot;
  final String text;
  // Keterangan kecil di bawah balasan bot: dijawab AI, FAQ, diteruskan, atau dijawab pengelola.
  final String source;
}

// Pengatur chat Tanya Sira. Disimpan di sini (bukan di widget) supaya riwayat tidak hilang saat kotak chat ditutup.
// Data diambil lewat ChatRepository (POST /chat). Pertanyaan yang tidak bisa dijawab AI, atau saat jatah AI
// habis, diteruskan ke pengelola; balasannya diambil berkala dan muncul di chat ini sebagai "Dijawab pengelola".
class ChatController extends ChangeNotifier {
  ChatController._(this._repo);
  static final ChatController instance = ChatController._(
    ChatRepository.instance,
  );

  final ChatRepository _repo;

  final List<ChatMessage> messages = [
    const ChatMessage(
      fromBot: true,
      text:
          'Halo! 👋 Selamat datang di Tanya Sira.\n'
          'Ada yang ingin kamu ketahui seputar Sumber Sira? Tanyakan soal tiket, harga, jam buka, keramaian, wahana, atau cara ke lokasi. Aku siap membantu!',
    ),
  ];
  bool busy = false;
  // Status koneksi terakhir ke backend. Header chat memakai ini supaya tidak menulis "Online" saat server mati.
  bool online = true;
  // Pertanyaan cepat dari backend (GET /chat/quick-questions). Kosong sampai server menjawab;
  // tidak ada daftar bawaan supaya tombol cepat selalu sama dengan yang diatur pengelola.
  List<String> quickQuestions = const [];
  // Balasan pengelola yang belum dilihat. Gelembung chat menampilkan titik selama nilainya di atas 0.
  int unread = 0;
  bool _cekBalasan = false;

  // Ambil pertanyaan cepat saat aplikasi dibuka. Gagal terhubung: daftar tetap kosong.
  Future<void> init() async {
    try {
      final list = await _repo.fetchQuickQuestions();
      final berubah =
          !online || (list.isNotEmpty && !listEquals(list, quickQuestions));
      online = true;
      if (list.isNotEmpty) {
        quickQuestions = list;
      }
      if (berubah) notifyListeners();
    } on ApiException catch (e) {
      // Server tidak terjangkau: tidak ada tombol cepat dan status chat menjadi Offline.
      final status = !e.offline;
      if (online != status) {
        online = status;
        notifyListeners();
      }
    } catch (e) {
      // Balasan server yang bentuknya tidak terduga juga tidak boleh menghentikan aplikasi.
      if (online) {
        online = false;
        notifyListeners();
      }
      debugPrint('ChatController.init gagal: $e');
    }
    if (online) await cekBalasanPengelola();
  }

  // Ambil balasan pengelola untuk pertanyaan yang diteruskan. Dipanggil saat aplikasi dibuka dan
  // di setiap sinkronisasi berkala (15 detik), jadi balasan tetap sampai walau aplikasi sempat ditutup.
  Future<void> cekBalasanPengelola() async {
    if (_cekBalasan) return;
    _cekBalasan = true;
    try {
      final ids = await _repo.pendingQuestions();
      if (ids.isEmpty) return;
      final replies = await _repo.fetchReplies(ids);
      if (replies.isEmpty) return;
      for (final r in replies) {
        final soal = r.question.length > 80
            ? '${r.question.substring(0, 80)}...'
            : r.question;
        messages.add(
          ChatMessage(
            fromBot: true,
            text: 'Soal "$soal":\n${r.answer}',
            source: 'Dijawab pengelola',
          ),
        );
      }
      unread += replies.length;
      await _repo.removePending(replies.map((r) => r.id));
      notifyListeners();
    } catch (e) {
      // Gagal mengambil balasan tidak mengganggu chat; dicoba lagi di sinkronisasi berikutnya.
      debugPrint('ChatController.cekBalasanPengelola gagal: $e');
    } finally {
      _cekBalasan = false;
    }
  }

  // Kotak chat dibuka atau sedang terbuka: balasan pengelola dianggap sudah dilihat.
  void tandaiDibaca() {
    if (unread == 0) return;
    unread = 0;
    notifyListeners();
  }

  // Label kecil di bawah jawaban bot.
  static String _label(ChatAnswer j) {
    if (!j.matched) return 'Diteruskan ke pengelola';
    return j.source == 'ai' ? 'Dijawab AI Tanya Sira' : 'FAQ pengelola';
  }

  void _add(ChatMessage m) {
    messages.add(m);
    notifyListeners();
  }

  // Kirim pertanyaan ke POST /chat lalu tampilkan jawabannya.
  Future<void> send(String text) async {
    final question = text.trim();
    if (question.isEmpty || busy) return;
    // Riwayat singkat dikirim sebelum pertanyaan baru dimasukkan (maksimal 6 pesan terakhir).
    final riwayat = [
      for (final m
          in messages.length > 6
              ? messages.sublist(messages.length - 6)
              : messages)
        (fromBot: m.fromBot, text: m.text),
    ];
    _add(ChatMessage(fromBot: false, text: question));
    busy = true;
    notifyListeners();
    try {
      final jawaban = await _repo.askChat(question, history: riwayat);
      online = true;
      // Diteruskan ke pengelola: simpan id-nya supaya balasan pengelola bisa diambil nanti.
      if (jawaban.questionId.isNotEmpty) {
        try {
          await _repo.addPending(jawaban.questionId);
        } catch (e) {
          debugPrint('Gagal menyimpan pertanyaan yang diteruskan: $e');
        }
      }
      _add(
        ChatMessage(
          fromBot: true,
          text: jawaban.answer,
          source: _label(jawaban),
        ),
      );
    } on ApiException catch (e) {
      online = !e.offline;
      _add(
        ChatMessage(
          fromBot: true,
          text: e.offline
              ? 'Server belum terjangkau. Periksa koneksi internet kamu, lalu coba lagi.'
              : e.message,
        ),
      );
    } finally {
      busy = false;
      notifyListeners();
    }
  }
}
