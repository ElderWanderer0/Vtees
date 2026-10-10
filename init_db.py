import sqlite3


def init_db():
    conn = sqlite3.connect('vtees.db')
    cursor = conn.cursor()

    # Kiosklar Tablosu (Sahadaki donanımlar)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS kiosks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            location_name TEXT NOT NULL,
            latitude REAL,
            longitude REAL,
            status TEXT DEFAULT 'active'
        )
    ''')

    # Gönüllüler Tablosu
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS volunteers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            phone_number TEXT NOT NULL,
            status TEXT DEFAULT 'available'
        )
    ''')

    # Yardım Talepleri Tablosu
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            kiosk_id INTEGER,
            volunteer_id INTEGER,
            category TEXT NOT NULL, -- Gıda, Sağlık, Kıyafet vb.
            status TEXT DEFAULT 'pending', -- pending, assigned, completed
            request_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (kiosk_id) REFERENCES kiosks (id),
            FOREIGN KEY (volunteer_id) REFERENCES volunteers (id)
        )
    ''')

    # Test için örnek bir kiosk ekleyelim
    cursor.execute("INSERT INTO kiosks (location_name, latitude, longitude) VALUES ('Merkez Meydan Kiosk', 41.0, 39.7)")

    conn.commit()
    conn.close()
    print("Veritabanı ve tablolar başarıyla oluşturuldu.")


if __name__ == '__main__':
    init_db()