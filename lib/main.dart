import 'package:flutter/material.dart';
import 'main_screen.dart'; // Yeni iskeleti içeri aktarıyoruz

void main() {
  runApp(const VteesApp());
}

class VteesApp extends StatelessWidget {
  const VteesApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Vtees',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        // Uygulamanın genel renk teması
        primaryColor: const Color(0xFF00796B),
        colorScheme: ColorScheme.fromSwatch().copyWith(
          secondary: const Color(0xFFFF9800), // Vurgu rengi (Turuncu)
        ),
        scaffoldBackgroundColor: const Color(0xFFF5F7FA), // Açık gri arka plan
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF00796B),
          foregroundColor: Colors.white,
          elevation: 0,
          centerTitle: true,
        ),
      ),
      home: const MainScreen(), // Uygulama artık MainScreen'den başlayacak
    );
  }
}