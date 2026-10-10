import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  // Kendi aktif Ngrok linkini buraya yapıştır (Sonunda /api olacak)
  static const String baseUrl = "https://herbs-scarce-plank.ngrok-free.dev/api";

  // Bekleyen talepleri getir (GET)
  static Future<List<dynamic>> getPendingRequests() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/requests/pending'));

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception("Talepler yüklenemedi. Hata kodu: ${response.statusCode}");
      }
    } catch (e) {
      throw Exception("Bağlantı hatası: $e");
    }
  }

  // Görevi tamamla (PUT)
  static Future<bool> completeRequest(int requestId) async {
    try {
      final response = await http.put(
        Uri.parse('$baseUrl/requests/$requestId/complete'),
      );

      if (response.statusCode == 200) {
        return true;
      } else {
        return false;
      }
    } catch (e) {
      return false;
    }
  }

  // Isı Haritası istatistiklerini getir (GET)
  static Future<List<dynamic>> getHeatmapStats() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/stats/heatmap'));

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception("İstatistikler yüklenemedi. Hata kodu: ${response.statusCode}");
      }
    } catch (e) {
      throw Exception("Bağlantı hatası: $e");
    }
  }
}