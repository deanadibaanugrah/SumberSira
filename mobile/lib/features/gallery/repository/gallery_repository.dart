import '../../../data/api_client.dart';
import '../../../models/gallery.dart';

// Repository galeri: pintu layar galeri ke data (ApiClient -> backend -> database dan penyimpanan foto).
class GalleryRepository {
  const GalleryRepository();
  static const instance = GalleryRepository();

  // GET /gallery: foto yang sudah disetujui pengelola.
  Future<List<GalleryPhoto>> fetchGallery({int limit = 60}) =>
      ApiClient.fetchGallery(limit: limit);

  // POST /gallery: unggah foto pengunjung (menunggu persetujuan pengelola).
  Future<GalleryPhoto> uploadGalleryPhoto({
    required String fileName,
    required List<int> fileBytes,
    required String title,
    required String owner,
    String caption = '',
  }) => ApiClient.uploadGalleryPhoto(
    fileName: fileName,
    fileBytes: fileBytes,
    title: title,
    owner: owner,
    caption: caption,
  );
}
