import '../../../data/api_client.dart';
import '../../../models/pricing.dart';
import '../../../models/ticket.dart';

// Repository tiket masuk: pintu layar tiket dan AppState ke data (ApiClient -> backend -> database).
class TicketRepository {
  const TicketRepository();
  static const instance = TicketRepository();

  // GET /pricing: harga tiket, parkir, dan sewa yang diatur pengelola.
  Future<PricingData> fetchPricing() => ApiClient.fetchPricing();

  // GET /time-slots: pilihan jam kedatangan.
  Future<List<String>> fetchTimeSlots() => ApiClient.fetchTimeSlots();

  // POST /tickets: beli tiket (pembayaran QRIS dibuat server).
  Future<Ticket> buyTicket({
    required String name,
    required String whatsapp,
    required int adults,
    required int kids,
    required Parking parking,
    required PaymentMethod payment,
    required String arrival,
  }) => ApiClient.buyTicket(
    name: name,
    whatsapp: whatsapp,
    adults: adults,
    kids: kids,
    parking: parking,
    payment: payment,
    arrival: arrival,
  );

  // GET /tickets?whatsapp=: riwayat tiket milik nomor WhatsApp ini.
  Future<List<Ticket>> fetchTickets(String whatsapp) =>
      ApiClient.fetchTickets(whatsapp);

  // GET /tickets/:code: satu tiket (status terbaru).
  Future<Ticket> fetchTicket(String code, String whatsapp) =>
      ApiClient.fetchTicket(code, whatsapp);
}
