import 'package:flutter/material.dart';
import 'api_service.dart';

class VolunteerScreen extends StatefulWidget {
  const VolunteerScreen({Key? key}) : super(key: key);

  @override
  _VolunteerScreenState createState() => _VolunteerScreenState();
}

class _VolunteerScreenState extends State<VolunteerScreen> {
  late Future<List<dynamic>> futureRequests;

  @override
  void initState() {
    super.initState();
    futureRequests = ApiService.getPendingRequests();
  }

  void _refreshList() {
    setState(() {
      futureRequests = ApiService.getPendingRequests();
    });
  }

  void _markAsCompleted(int id) async {
    bool success = await ApiService.completeRequest(id);
    if (success) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text("Görev başarıyla tamamlandı! ✅", style: TextStyle(fontWeight: FontWeight.bold)),
          backgroundColor: Colors.green,
          behavior: SnackBarBehavior.floating,
        ),
      );
      _refreshList();
    } else {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text("Görev güncellenirken hata oluştu! ❌"),
          backgroundColor: Colors.red,
          behavior: SnackBarBehavior.floating,
        ),
      );
    }
  }

  // Kategoriye göre dinamik ikon seçici
  IconData _getCategoryIcon(String category) {
    String lowerCat = category.toLowerCase();
    if (lowerCat.contains("gıda")) return Icons.restaurant;
    if (lowerCat.contains("ilaç") || lowerCat.contains("sağlık")) return Icons.medical_services;
    if (lowerCat.contains("kıyafet")) return Icons.checkroom;
    return Icons.inventory_2; // Varsayılan ikon
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Bekleyen Talepler', style: TextStyle(fontWeight: FontWeight.bold)),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _refreshList,
            tooltip: 'Yenile',
          )
        ],
      ),
      body: FutureBuilder<List<dynamic>>(
        future: futureRequests,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator(color: Color(0xFF00796B)));
          } else if (snapshot.hasError) {
            return Center(
              child: Text('Hata: ${snapshot.error}', style: const TextStyle(color: Colors.red)),
            );
          } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
            // Boş durum (Empty State) tasarımı
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.check_circle_outline, size: 80, color: Colors.grey[400]),
                  const SizedBox(height: 16),
                  Text(
                    'Şu an bekleyen talep yok.\nHarika bir iş çıkarıyorsunuz!',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 16, color: Colors.grey[600], height: 1.5),
                  ),
                ],
              ),
            );
          }

          final requests = snapshot.data!;

          return ListView.builder(
            padding: const EdgeInsets.all(16), // Kenarlardan boşluk
            itemCount: requests.length,
            itemBuilder: (context, index) {
              final req = requests[index];
              return Card(
                elevation: 3, // Hafif gölge
                margin: const EdgeInsets.only(bottom: 16),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16), // Yuvarlatılmış köşeler
                ),
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
                  child: ListTile(
                    leading: Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: const Color(0xFF00796B).withOpacity(0.1), // Temaya uygun transparan arka plan
                        shape: BoxShape.circle,
                      ),
                      child: Icon(
                        _getCategoryIcon(req['category']),
                        color: const Color(0xFF00796B),
                        size: 28,
                      ),
                    ),
                    title: Text(
                      req['category'],
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                    ),
                    subtitle: Padding(
                      padding: const EdgeInsets.only(top: 8.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Icon(Icons.location_on, size: 16, color: Colors.grey),
                              const SizedBox(width: 4),
                              Expanded(
                                child: Text(
                                    req['location_name'],
                                    style: TextStyle(color: Colors.grey[800], fontWeight: FontWeight.w500)
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Row(
                            children: [
                              const Icon(Icons.access_time, size: 16, color: Colors.grey),
                              const SizedBox(width: 4),
                              Text(
                                  req['request_time'],
                                  style: TextStyle(color: Colors.grey[600], fontSize: 12)
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    trailing: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFFFF9800), // Vurgu rengi (Turuncu)
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(20), // Hap şeklinde buton
                        ),
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                        elevation: 2,
                      ),
                      onPressed: () => _markAsCompleted(req['id']),
                      child: const Text('Teslim Et', style: TextStyle(fontWeight: FontWeight.bold)),
                    ),
                  ),
                ),
              );
            },
          );
        },
      ),
    );
  }
}