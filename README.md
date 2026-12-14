# Inventory Management System

Aplikasi inventory sederhana untuk Tugas 13 mata kuliah Cloud Computing and Distributed Systems (SaaS). Backend menggunakan Python Flask, frontend HTML/CSS/JavaScript, dan data disimpan pada file JSON tanpa database.

## Struktur Project

```
inventory-management-system/
├── app/
│   ├── __init__.py      # application factory
│   ├── api.py           # REST API
│   ├── config.py        # konfigurasi berbasis environment variable
│   ├── storage.py       # penyimpanan data JSON
│   └── web.py           # route halaman frontend
├── data/                # data JSON (dibuat otomatis saat pertama dijalankan)
├── static/
│   ├── css/style.css
│   └── js/app.js
├── templates/index.html
├── .env.example
├── requirements.txt
└── run.py
```

## Menjalankan Project

1. Buat virtual environment:

   ```
   py -m venv .venv
   .venv\Scripts\activate
   ```

2. Install dependencies:

   ```
   pip install -r requirements.txt
   ```

3. Salin konfigurasi:

   ```
   copy .env.example .env
   ```

4. Jalankan aplikasi:

   ```
   python run.py
   ```

5. Buka `http://127.0.0.1:5000`.

## Penerapan Twelve-Factor App

### 1. Codebase

- Satu repository Git untuk seluruh aplikasi (frontend dan backend).
- Tidak ada duplikasi codebase; environment development dan production memakai kode yang sama, perbedaannya hanya konfigurasi.

### 2. Dependencies

- Dependency backend dideklarasikan eksplisit pada `requirements.txt` dengan versi ter-pin dan diisolasi di dalam virtual environment.
- Frontend tidak memakai dependency eksternal (vanilla HTML/CSS/JavaScript), sehingga tidak bergantung pada CDN maupun package global.

### 3. Config (Development Configuration)

- Konfigurasi disimpan pada environment variable, bukan di-hardcode: `FLASK_ENV`, `SECRET_KEY`, `HOST`, `PORT`, dan `DATA_DIR`.
- `.env` dipakai untuk development dan tidak di-commit; `.env.example` disediakan sebagai template.
- `config.py` menyediakan `DevelopmentConfig` dan `ProductionConfig` yang dipilih melalui `FLASK_ENV`.

## API

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/api/health` | Cek status API |
| GET | `/api/<entity>` | Ambil semua data |
| POST | `/api/<entity>` | Tambah data |
| PUT | `/api/<entity>/<id>` | Ubah data |
| DELETE | `/api/<entity>/<id>` | Hapus data |

`<entity>` yang tersedia: `products`, `categories`, `suppliers`.

## Konfigurasi

| Variable | Default | Keterangan |
| --- | --- | --- |
| `FLASK_ENV` | `development` | Pilih `development` atau `production` |
| `SECRET_KEY` | `dev-secret-key` | Secret key aplikasi Flask |
| `HOST` | `127.0.0.1` | Host server |
| `PORT` | `5000` | Port server |
| `DATA_DIR` | `data` | Lokasi penyimpanan file JSON |
