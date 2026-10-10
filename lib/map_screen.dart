import 'dart:async'; // Completer için gerekli kütüphane
import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'api_service.dart';

class MapScreen extends StatefulWidget {
  const MapScreen({Key? key}) : super(key: key);

  @override
  _MapScreenState createState() => _MapScreenState();
}

class _MapScreenState extends State<MapScreen> {
  // Eksik olan _controller tanımı buraya eklendi:
  final Completer<GoogleMapController> _controller = Completer();

  Set<Circle> _circles = {};
  Set<Marker> _markers = {};

  // Başlangıç konumu
  final CameraPosition _initialPosition = const CameraPosition(
    target: LatLng(40.9950, 39.7760),
    zoom: 13,
  );

  @override
  void initState() {
    super.initState();
    _loadHeatmapData();
  }

  void _loadHeatmapData() async {
    try {
      final stats = await ApiService.getHeatmapStats();
      Set<Circle> tempCircles = {};
      Set<Marker> tempMarkers = {};

      for (var stat in stats) {
        double lat = stat['latitude'];
        double lng = stat['longitude'];
        int totalRequests = stat['total_requests'];
        LatLng position = LatLng(lat, lng);

        double radius = 150.0 + (totalRequests * 50);
        Color circleColor = totalRequests > 5 ? Colors.red : const Color(0xFFFF9800);

        tempCircles.add(
          Circle(
            circleId: CircleId('circle_${stat['id']}'),
            center: position,
            radius: radius,
            fillColor: circleColor.withOpacity(0.3),
            strokeColor: circleColor,
            strokeWidth: 2,
          ),
        );

        tempMarkers.add(
          Marker(
            markerId: MarkerId('marker_${stat['id']}'),
            position: position,
            infoWindow: InfoWindow(
              title: stat['location_name'],
              snippet: 'Toplam Gelen Talep: $totalRequests',
            ),
            icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueCyan),
          ),
        );
      }

      if (mounted) {
        setState(() {
          _circles = tempCircles;
          _markers = tempMarkers;
        });

        // Kamera, veritabanından gelen ilk Kiosk'un olduğu konuma uçsun
        if (stats.isNotEmpty) {
          double firstLat = stats[0]['latitude'];
          double firstLng = stats[0]['longitude'];

          final GoogleMapController controller = await _controller.future;
          controller.animateCamera(
            CameraUpdate.newCameraPosition(
              CameraPosition(
                target: LatLng(firstLat, firstLng),
                zoom: 15.0,
              ),
            ),
          );
        }
      }
    } catch (e) {
      debugPrint("Harita verisi çekilemedi: $e");
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Bölgesel Yoğunluk', style: TextStyle(fontWeight: FontWeight.bold)),
      ),
      body: GoogleMap(
        initialCameraPosition: _initialPosition,
        circles: _circles,
        markers: _markers,
        myLocationButtonEnabled: true,
        zoomControlsEnabled: false,
        onMapCreated: (GoogleMapController controller) {
          _controller.complete(controller); // Harita hazır olduğunda controller'ı bağla
        },
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _loadHeatmapData,
        backgroundColor: const Color(0xFF00796B),
        child: const Icon(Icons.refresh, color: Colors.white),
      ),
    );
  }
}