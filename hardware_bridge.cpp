#include <iostream>
#include <string>
#include <winsock2.h>

// Sadece bu kütüphane yeterli
#pragma comment(lib, "ws2_32.lib")

int main() {
    WSADATA wsaData;

    // 1. Winsock Baþlatma
    if (WSAStartup(MAKEWORD(2, 2), &wsaData) != 0) {
        std::cout << "Winsock baslatilamadi." << std::endl;
        return 1;
    }

    // 2. Soket Oluþturma
    SOCKET serverSocket = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
    if (serverSocket == INVALID_SOCKET) {
        std::cout << "Soket olusturma hatasi." << std::endl;
        WSACleanup();
        return 1;
    }

    // 3. Ayarlar (inet_pton yerine en eski ve sorunsuz inet_addr kullanýyoruz)
    sockaddr_in service;
    service.sin_family = AF_INET;
    service.sin_port = htons(8080);
    service.sin_addr.s_addr = inet_addr("127.0.0.1");

    // 4. Portu Baðlama (Bind)
    if (bind(serverSocket, (SOCKADDR*)&service, sizeof(service)) == SOCKET_ERROR) {
        std::cout << "Bind hatasi. 8080 portu dolu olabilir." << std::endl;
        closesocket(serverSocket);
        WSACleanup();
        return 1;
    }

    // 5. Dinleme (Listen)
    if (listen(serverSocket, 1) == SOCKET_ERROR) {
        std::cout << "Listen hatasi." << std::endl;
        closesocket(serverSocket);
        WSACleanup();
        return 1;
    }

    std::cout << "[*] C++ Donanim Servisi basladi (Port: 8080). Baglanti bekleniyor..." << std::endl;

    // 6. Baðlantý Kabul Etme (Accept)
    SOCKET acceptSocket = accept(serverSocket, NULL, NULL);
    if (acceptSocket == INVALID_SOCKET) {
        std::cout << "Accept hatasi." << std::endl;
        closesocket(serverSocket);
        WSACleanup();
        return 1;
    }

    std::cout << "[+] Kiosk Arayuzu baglandi!" << std::endl;

    // Sonsuz Döngü
    std::string nfc_uid;
    while (true) {
        std::cout << "Sanal UID (Kart Numarasi) girin: ";
        std::cin >> nfc_uid;

        std::string payload = "{\"device\": \"NFC_READER\", \"uid\": \"" + nfc_uid + "\"}\n";

        int byteCount = send(acceptSocket, payload.c_str(), payload.length(), 0);
        if (byteCount == SOCKET_ERROR) {
            std::cout << "Baglanti koptu." << std::endl;
            break;
        }
        std::cout << "-> Arayuze iletildi: " << nfc_uid << std::endl;
    }

    closesocket(acceptSocket);
    closesocket(serverSocket);
    WSACleanup();

    return 0;
}
