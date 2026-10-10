from flask import Flask, request, jsonify, render_template
import sqlite3

app = Flask(__name__)
@app.route('/')
def home():
    return render_template('index.html')

def get_db_connection():
    conn = sqlite3.connect('vtees.db')
    conn.row_factory = sqlite3.Row  # Sütun isimleriyle erişim için
    return conn


# Kiosktan yeni bir yardım talebi geldiğinde çalışacak uç nokta
@app.route('/api/requests', methods=['POST'])
def create_request():
    data = request.get_json()

    kiosk_id = data.get('kiosk_id')
    category = data.get('category')

    if not kiosk_id or not category:
        return jsonify({"error": "Eksik veri: kiosk_id ve category zorunludur"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute(
        'INSERT INTO requests (kiosk_id, category) VALUES (?, ?)',
        (kiosk_id, category)
    )
    conn.commit()
    request_id = cursor.lastrowid
    conn.close()

    return jsonify({
        "message": "Yardım talebi başarıyla oluşturuldu",
        "request_id": request_id,
        "status": "pending"
    }), 201


# Gönüllü mobil uygulamasının bekleyen talepleri çekeceği uç nokta
@app.route('/api/requests/pending', methods=['GET'])
def get_pending_requests():
    conn = get_db_connection()
    # Kiosk lokasyonu ile birlikte bekleyen talepleri çekelim
    requests = conn.execute('''
        SELECT r.id, r.category, r.request_time, k.location_name, k.latitude, k.longitude
        FROM requests r
        JOIN kiosks k ON r.kiosk_id = k.id
        WHERE r.status = 'pending'
    ''').fetchall()
    conn.close()

    result = [dict(row) for row in requests]
    return jsonify(result), 200


# Gönüllünün yardımı teslim ettiğinde çalışacak uç nokta
@app.route('/api/requests/<int:request_id>/complete', methods=['PUT'])
def complete_request(request_id):
    conn = get_db_connection()
    cursor = conn.cursor()

    # Talebin durumunu pending'den completed'a güncelliyoruz
    cursor.execute(
        "UPDATE requests SET status = 'completed' WHERE id = ? AND status = 'pending'",
        (request_id,)
    )

    # Eğer güncellenen satır yoksa (ID yanlışsa veya zaten tamamlanmışsa)
    if cursor.rowcount == 0:
        conn.close()
        return jsonify({"error": "Talep bulunamadı veya zaten tamamlanmış/atanmış durumda"}), 404

    conn.commit()
    conn.close()

    return jsonify({
        "message": f"Talep #{request_id} başarıyla teslim edildi olarak işaretlendi",
        "status": "completed"
    }), 200


# Harita ekranı için sistemdeki tüm Kioskların konumlarını getirir
@app.route('/api/kiosks', methods=['GET'])
def get_kiosks():
    conn = get_db_connection()
    # Sadece aktif olan kioskları çekiyoruz
    kiosks = conn.execute(
        "SELECT id, location_name, latitude, longitude, status FROM kiosks WHERE status = 'active'").fetchall()
    conn.close()

    result = [dict(row) for row in kiosks]
    return jsonify(result), 200


# Sistem yöneticileri için bölgesel talep yoğunluğu (Isı Haritası) verisi
@app.route('/api/stats/heatmap', methods=['GET'])
def get_heatmap_stats():
    conn = get_db_connection()

    # Hangi kiosktan toplam kaç adet yardım talebi geldiğini gruplayarak çekiyoruz
    stats = conn.execute('''
        SELECT k.id, k.location_name, k.latitude, k.longitude, COUNT(r.id) as total_requests
        FROM kiosks k
        LEFT JOIN requests r ON k.id = r.kiosk_id
        GROUP BY k.id
    ''').fetchall()

    conn.close()

    result = [dict(row) for row in stats]
    return jsonify(result), 200


if __name__ == '__main__':
    # Sunucuyu tüm ağ arayüzlerine açıyoruz (Mobil cihazlardan vs. test edebilmek için)
    app.run(host='0.0.0.0', port=5000, debug=True)