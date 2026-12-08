// Satu alat sewa atau wahana dari backend (GET /rides).
class Wahana {
  const Wahana({
    required this.id,
    required this.name,
    required this.category,
    required this.price,
    this.unit = '',
    this.ikon = '',
  });

  // Membuat objek dari satu item JSON.
  factory Wahana.fromJson(Map<String, dynamic> json) => Wahana(
    id: json['id'] as String,
    name: json['name'] as String,
    category: json['category'] as String,
    price: json['price'] as int,
    unit: (json['unit'] as String?) ?? '',
    ikon: (json['icon'] as String?) ?? '',
  );

  final String id;
  final String name;
  final String category;
  final int price;
  final String unit;
  // Kunci ikon pilihan admin (mis. "sepeda", "flyingfox"); digambar oleh RideIcon.
  final String ikon;

  // Nama untuk layar booking, mis. "ATV (15 menit)" atau "Kereta Sawah (per kepala)".
  String get label {
    if (unit.isEmpty) return name;
    return unit.contains('menit') ? '$name ($unit)' : '$name (per $unit)';
  }
}
