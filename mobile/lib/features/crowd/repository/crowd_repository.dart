import '../../../data/api_client.dart';
import '../../../models/live.dart';

// Repository keramaian: pintu CrowdState ke data (ApiClient -> backend -> database).
// View dan ViewModel tidak memanggil ApiClient langsung, jadi sumber data bisa diganti tanpa mengubah layar.
class CrowdRepository {
  const CrowdRepository();
  static const instance = CrowdRepository();

  // GET /crowd: tingkat keramaian sekarang dan perkiraan per jam.
  Future<CrowdInfo> fetchCrowd() => ApiClient.fetchCrowd();
}
