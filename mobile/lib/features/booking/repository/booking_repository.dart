import '../../../data/api_client.dart';
import '../../../models/booking.dart';
import '../../../models/wahana.dart';

// Repository booking wahana: pintu BookingController dan AppState ke data (ApiClient -> backend -> database).
class BookingRepository {
  const BookingRepository();
  static const instance = BookingRepository();

  // GET /rides: wahana dan sewa alat yang aktif.
  Future<List<Wahana>> fetchWahana() => ApiClient.fetchWahana();

  // GET /booking-slots: pilihan jam booking.
  Future<List<({String id, String label})>> fetchBookingSlots() =>
      ApiClient.fetchBookingSlots();

  // POST /bookings: buat booking baru (pembayaran QRIS dibuat server).
  Future<Booking> createBooking({
    required String name,
    required String whatsapp,
    required String slot,
    required List<({String rideId, int qty})> items,
  }) => ApiClient.createBooking(
    name: name,
    whatsapp: whatsapp,
    slot: slot,
    items: items,
  );

  // GET /bookings?whatsapp=: riwayat booking milik nomor WhatsApp ini.
  Future<List<Booking>> fetchBookings(String whatsapp) =>
      ApiClient.fetchBookings(whatsapp);

  // GET /bookings/:code: satu booking (status terbaru).
  Future<Booking> fetchBooking(String code, String whatsapp) =>
      ApiClient.fetchBooking(code, whatsapp);
}
