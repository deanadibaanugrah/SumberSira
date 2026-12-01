import 'package:shared_preferences/shared_preferences.dart';

import '../../../data/api_client.dart';
import '../../../models/live.dart';

// Repository chat Tanya Sira: satu-satunya pintu ChatController ke data.
// Alurnya View -> ViewModel (ChatController) -> Repository -> ApiClient -> backend -> database.
// Selain backend, repository ini juga menyimpan id pertanyaan yang diteruskan ke pengelola di HP
// (SharedPreferences), supaya balasannya tetap sampai walau aplikasi sempat ditutup.
class ChatRepository {
  const ChatRepository();
  static const instance = ChatRepository();

  static const _menungguKey = 'chat_pertanyaan_menunggu';
  // Sama dengan batas GET /chat/answers di backend (maksimal 20 id sekali minta).
  static const _maksMenunggu = 20;

  // GET /chat/quick-questions: tombol pertanyaan cepat yang diatur pengelola.
  Future<List<String>> fetchQuickQuestions() => ApiClient.fetchQuickQuestions();

  // POST /chat: jawaban AI atau FAQ. Bila tidak terjawab, server meneruskannya ke pengelola dan
  // mengirim questionId untuk mengambil balasannya nanti.
  Future<ChatAnswer> askChat(
    String message, {
    List<({bool fromBot, String text})> history = const [],
  }) => ApiClient.askChat(message, history: history);

  // GET /chat/answers: balasan pengelola untuk pertanyaan yang diteruskan.
  Future<List<ChatReply>> fetchReplies(List<String> ids) =>
      ApiClient.fetchChatAnswers(ids);

  // Id pertanyaan yang masih menunggu balasan pengelola.
  Future<List<String>> pendingQuestions() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getStringList(_menungguKey) ?? const [];
  }

  Future<void> addPending(String id) async {
    final prefs = await SharedPreferences.getInstance();
    final list = [
      ...(prefs.getStringList(_menungguKey) ?? const <String>[]).where(
        (x) => x != id,
      ),
      id,
    ];
    await prefs.setStringList(
      _menungguKey,
      list.length > _maksMenunggu
          ? list.sublist(list.length - _maksMenunggu)
          : list,
    );
  }

  Future<void> removePending(Iterable<String> ids) async {
    final hapus = ids.toSet();
    final prefs = await SharedPreferences.getInstance();
    final list = prefs.getStringList(_menungguKey) ?? const <String>[];
    await prefs.setStringList(_menungguKey, [
      for (final x in list)
        if (!hapus.contains(x)) x,
    ]);
  }
}
