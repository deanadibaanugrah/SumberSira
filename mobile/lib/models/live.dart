// Model data "live" dari backend: keramaian dan chat Tanya Sira.

// Live Crowd saat ini, dihitung backend dari tiket yang di scan masuk dan belum keluar.
// forecast = prakiraan jumlah pengunjung per jam hari ini menurut kebiasaan (dari backend).
class CrowdInfo {
  const CrowdInfo({
    required this.inside,
    required this.percent,
    required this.label,
    required this.capacity,
    this.updatedAt,
    this.forecast = const [],
  });

  factory CrowdInfo.fromJson(Map<String, dynamic> j) => CrowdInfo(
    inside: j['inside'] as int,
    percent: j['percent'] as int,
    label: j['label'] as String,
    capacity: j['capacity'] as int,
    updatedAt: j['updatedAt'] as String?,
    forecast: [
      for (final f in (j['forecast'] as List? ?? const []))
        (
          hour: (f as Map<String, dynamic>)['hour'] as String,
          count: (f['count'] as num?)?.toInt() ?? 0,
        ),
    ],
  );

  final int inside;
  final int percent;
  final String label;
  final int capacity;
  // Waktu terakhir angka ini diperbarui server (ISO UTC).
  final String? updatedAt;
  // Prakiraan pengunjung per jam, mis. (hour: "08", count: 30).
  final List<({String hour, int count})> forecast;
}

// Jawaban POST /chat. matched false = diteruskan ke pengelola (server mencatatnya di Belum Terjawab).
// source: "faq" = jawaban tulisan admin, "ai" = dijawab AI, "pengelola" = AI tidak tersedia dan FAQ tidak cocok.
class ChatAnswer {
  const ChatAnswer({
    required this.answer,
    required this.matched,
    this.source = '',
    this.questionId = '',
  });

  factory ChatAnswer.fromJson(Map<String, dynamic> j) => ChatAnswer(
    answer: j['answer'] as String? ?? '',
    matched: j['matched'] as bool? ?? false,
    source: j['source'] as String? ?? '',
    questionId: j['questionId'] as String? ?? '',
  );

  final String answer;
  // true = terjawab (AI atau FAQ); false = diteruskan ke pengelola.
  final bool matched;
  // 'ai', 'faq', atau 'pengelola' (AI sedang tidak tersedia dan FAQ tidak cocok).
  final String source;
  // Diisi bila pertanyaan diteruskan ke pengelola; dipakai untuk mengambil balasannya (GET /chat/answers).
  final String questionId;
}

// Balasan pengelola untuk pertanyaan yang diteruskan chatbot (GET /chat/answers).
class ChatReply {
  const ChatReply({
    required this.id,
    required this.question,
    required this.answer,
    this.answeredAt,
  });

  factory ChatReply.fromJson(Map<String, dynamic> j) => ChatReply(
    id: j['id'] as String? ?? '',
    question: j['question'] as String? ?? '',
    answer: j['answer'] as String? ?? '',
    answeredAt: DateTime.tryParse(j['answeredAt'] as String? ?? ''),
  );

  final String id;
  final String question;
  final String answer;
  final DateTime? answeredAt;
}
