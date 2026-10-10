import socket
import json
import requests


def run_integration_client():
    host = '127.0.0.1'
    port = 8080
    api_url = 'http://localhost:5000/api/requests'

    client_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)

    try:
        client_socket.connect((host, port))
        print("[+] Kiosk Arayüzü (Simülasyon) C++ servisine bağlandı.\n")

        while True:
            data = client_socket.recv(1024)
            if not data:
                break

            # C++'tan gelen JSON string'ini Python sözlüğüne (dictionary) çevir
            raw_data = data.decode('utf-8').strip()
            parsed_data = json.loads(raw_data)
            uid = parsed_data.get("uid")

            print(f"[*] Donanımdan kart okundu: {uid}")
            print("[*] API'ye yardım talebi iletiliyor...")

            # Flask API'sine gönderilecek veri paketi
            # Gerçek senaryoda "category" kullanıcının ekrandan seçtiği değer olur, şimdilik sabit yolluyoruz
            api_payload = {
                "kiosk_id": 1,
                "category": "Gıda - Temel Erzak"
            }

            # API'ye POST isteği at
            try:
                response = requests.post(api_url, json=api_payload)
                if response.status_code == 201:
                    print(f"[+] Başarılı! Veritabanına işlendi: {response.json()}\n")
                else:
                    print(f"[-] API Hatası: {response.text}\n")
            except requests.exceptions.ConnectionError:
                print("[-] API'ye ulaşılamadı. app.py (Flask) sunucusunun çalıştığından emin olun.\n")

    except ConnectionRefusedError:
        print("[-] Bağlantı reddedildi. C++ (hardware_bridge.exe) servisini kontrol edin.")
    except json.JSONDecodeError:
        print("[-] Gelen veri geçerli bir JSON değil.")
    finally:
        client_socket.close()


if __name__ == '__main__':
    run_integration_client()