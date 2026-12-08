# Bukti uji — Praktikum 11 FastAPI

Diuji 8 Des 2026 di local dengan `bash test_api.sh` (log lengkap:
`docs/bukti-uji.txt`). Server: `fastapi dev main.py` di
http://127.0.0.1:8000, `/docs` membalas 200. Semua 19 pemeriksaan lolos.

## Hasil ringkas

| Uji | Hasil |
|---|---|
| `GET /` | 200 `{"pesan": "API KRS berjalan"}` |
| `GET /matkul` (tanpa query) | 200, 4 data (batas bawaan 5 + A = 6) |
| `GET /matkul?sks=3` | 200, 3 data; `?sks=2` → 1 data (Kerja Praktik) |
| `GET /matkul?batas=2` | 200, 2 data pertama |
| `GET /matkul/IF25-22014` | 200, Pengembangan Aplikasi Web, 3 SKS |
| `GET /matkul/IF25-99999` | 404 `{"detail": "Mata kuliah dengan kode IF25-99999 tidak ditemukan"}` |
| `GET /halo/Annisa` | 200 `{"pesan": "Halo, Annisa!"}` |
| `POST /matkul` IF25-21020 Jaringan Komputer 3 SKS | 201 |
| `POST /matkul` kode yang sama lagi | 409 `{"detail": "Mata kuliah dengan kode IF25-21020 sudah ada"}` |
| `PUT /matkul/IF25-21020` | 200, nama jadi “Jaringan Komputer Lanjut”, 2 SKS |
| `PUT /matkul/IF25-99999` | 404 |
| `DELETE /matkul/IF25-21020` | 204 (tanpa body); dihapus lagi → 404 |
| `GET /matkul` setelah hapus | 200, kembali 4 data awal |

## Respons 422 yang dicatat

`GET /matkul?sks=tiga` (422):

- `loc`: `["query", "sks"]`
- `msg`: `Input should be a valid integer, unable to parse string as an integer`

`POST /matkul` — empat body salah (422):

1. Kode `PAW-123` — `loc`: `["body", "kode"]`, `msg`: `String should match pattern '^IF\d{2}-\d{5}$'`
2. Nama `AI` — `loc`: `["body", "nama"]`, `msg`: `String should have at least 3 characters`
3. SKS `9` — `loc`: `["body", "sks"]`, `msg`: `Input should be less than or equal to 6`
4. SKS `"tiga"` — `loc`: `["body", "sks"]`, `msg`: `Input should be a valid integer, unable to parse string as an integer`

## CORS

`curl -H "Origin: http://localhost:3000" http://127.0.0.1:8000/matkul`
membalas 200 dengan header `access-control-allow-origin: http://localhost:3000`
dan `access-control-allow-credentials: true`. Preflight `OPTIONS` membalas
200 dengan `access-control-allow-methods: DELETE, GET, HEAD, OPTIONS, PATCH,
POST, PUT, QUERY`.

Sebelum CORS dipasang, fetch dari halaman `http://localhost:3000` diblokir
browser: *“blocked by CORS policy: No 'Access-Control-Allow-Origin' header
is present on the requested resource”* dan data tidak tampil. Sesudah
`CORSMiddleware` dipasang, data tampil dan form POST bisa dipakai.

## Halaman Next.js (`web/`)

`npm install` lalu `npm run build` berhasil (Next.js 15.5.29, route `/`
1.34 kB). `npm run start -p 3000` menyajikan halaman: judul “Mata kuliah”,
“Total SKS diambil: 0 / 22 SKS”, teks “Memuat...”, dan formulir “Tambah
mata kuliah” (kode, nama, SKS). Pengambilan data dan POST dilakukan di
browser ke `http://localhost:8000/matkul`; pesan 422 dari `detail[0].msg`
ditampilkan di dekat kolom yang salah.
