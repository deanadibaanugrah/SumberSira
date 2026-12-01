import '../../../data/api_client.dart';
import '../../../models/gallery.dart';

// Repository AI Photo Studio: pintu layar AI Photo ke data (ApiClient -> backend).
// Backend hanya menjernihkan foto (tanpa model generatif), lalu hasilnya bisa dibagikan ke galeri.
class AiPhotoRepository {
  const AiPhotoRepository();
  static const instance = AiPhotoRepository();

  // POST /ai-photo: unggah foto lalu jernihkan dengan kekuatan tertentu.
  Future<AiPhotoResult> enhancePhoto({
    required String fileName,
    required List<int> fileBytes,
    int strength = 60,
  }) => ApiClient.enhancePhoto(
    fileName: fileName,
    fileBytes: fileBytes,
    strength: strength,
  );

  // POST /ai-photo/:id/strength: ubah kekuatan penjernihan tanpa unggah ulang.
  Future<AiPhotoResult> setAiPhotoStrength({
    required String id,
    required int strength,
  }) => ApiClient.setAiPhotoStrength(id: id, strength: strength);

  // POST /ai-photo/:id/share-to-gallery: kirim hasil ke galeri (menunggu persetujuan pengelola).
  Future<GalleryPhoto> shareAiPhotoToGallery({
    required String id,
    required String title,
    required String owner,
    String caption = '',
  }) => ApiClient.shareAiPhotoToGallery(
    id: id,
    title: title,
    owner: owner,
    caption: caption,
  );
}
