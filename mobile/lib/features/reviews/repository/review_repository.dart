import '../../../data/api_client.dart';
import '../../../models/review.dart';

// Repository ulasan: pintu AppState ke data ulasan (ApiClient -> backend -> database).
class ReviewRepository {
  const ReviewRepository();
  static const instance = ReviewRepository();

  // GET /reviews: ringkasan bintang dan ulasan terbaru yang tampil.
  Future<ReviewSummary> fetchReviews({int limit = 20}) =>
      ApiClient.fetchReviews(limit: limit);

  // POST /reviews: kirim ulasan pengunjung.
  Future<Review> postReview({
    required String name,
    required int stars,
    required String text,
  }) => ApiClient.postReview(name: name, stars: stars, text: text);
}
