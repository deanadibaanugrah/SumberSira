import '../../../data/api_client.dart';
import '../../../models/payment.dart';

// Repository pembayaran QRIS: dipakai layar pembayaran tiket dan booking.
// Server yang menghubungi Midtrans (atau mode simulasi); aplikasi hanya membaca status pembayaran.
class PaymentRepository {
  const PaymentRepository();
  static const instance = PaymentRepository();

  // GET /payments/:id: QRIS, batas waktu, dan status pembayaran terbaru.
  Future<PaymentInfo> fetchPayment(String id) => ApiClient.fetchPayment(id);

  // POST /payments/:id/simulate-pay: tandai lunas, hanya aktif di mode simulasi (bukan Midtrans).
  Future<PaymentInfo> simulatePayment(String id) =>
      ApiClient.simulatePayment(id);
}
