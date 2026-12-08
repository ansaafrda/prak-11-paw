# Praktikum 11 — Kerangka Kerja FastAPI

**Annisa Afrida — NIM 124140121** · IF25-22014 Pengembangan Aplikasi Web, Teknik Informatika ITERA

Repo latihan pribadi untuk Tugas Praktikum Minggu 11 di
https://kuliah.mhabibalgifari.web.id/sesi/59 (deadline 10 Des 2026).
Dibuat dari starter code
https://github.com/informatika-itera/IF25-22014-Pengembangan-Aplikasi-Web
(folder `02 Hands-on/P11 - FastAPI - Hands-on/starter` dan halaman KRS P7).

- **A = 1** (digit terakhir NIM) → batas bawaan `GET /matkul` adalah `5 + A = 6`.
- **B = 2** (digit kedua dari belakang) → batas ambil KRS di halaman web adalah `20 + B = 22` SKS.

## Yang dikerjakan

Semua `TODO` di `main.py` selesai:

| Endpoint | Keterangan |
|---|---|
| `GET /` | `{"pesan": "API KRS berjalan"}` |
| `GET /matkul?sks=&batas=` | Daftar, filter `sks` opsional, `batas` bawaan 6 |
| `GET /matkul/{kode}` | Detail, **404** bila kode tidak ada |
| `GET /halo/{nama}` | `{"pesan": "Halo, {nama}!"}` |
| `POST /matkul` | **201**, **409** bila kode sudah ada |
| `PUT /matkul/{kode}` | Ubah, **404** bila kode tidak ada |
| `DELETE /matkul/{kode}` | **204**, **404** bila kode tidak ada |

Model `MatkulIn`/`MatkulOut` (Pydantic): `kode` berpola `IF00-00000`
(`^IF\d{2}-\d{5}$`), `nama` minimal 3 huruf, `sks` 1–6. Data salah dibalas
**422** dengan `detail[0].loc` dan `detail[0].msg` (lihat `docs/bukti-uji.md`).

CORS dipasang dengan `CORSMiddleware` untuk `http://localhost:3000`, sehingga
halaman Next.js di `web/` bisa `fetch` ke API. Tanpa CORS, browser memblokir
dengan pesan *“blocked by CORS policy: No 'Access-Control-Allow-Origin'
header is present on the requested resource”*.

Halaman KRS (`web/`, dari starter P7) mengambil data dari
`http://localhost:8000/matkul`, menampilkan kartu mata kuliah, total SKS
diambil (batas 22 SKS), dan formulir tambah yang mengirim `POST`. Bila API
membalas 422, pesan `detail[0].msg` ditampilkan di dekat kolom yang salah;
bila 201, tampil pesan berhasil.

## Menjalankan API

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
fastapi dev main.py
```

Buka http://127.0.0.1:8000/docs untuk mencoba semua endpoint.

## Menjalankan halaman web

```bash
cd web
npm install
npm run dev   # http://localhost:3000 — pastikan API di atas sudah menyala
```

## Uji coba

```bash
bash test_api.sh   # 19 pemeriksaan curl, hasilnya di docs/bukti-uji.txt
```

Semua 19 pemeriksaan lolos di local (8 Des 2026): daftar/filter/batas,
detail 200 dan 404, `sks=tiga` 422, `/halo/Annisa`, POST 201 dan 409,
empat body salah 422, PUT 200 dan 404, DELETE 204 dan 404, serta header
CORS `access-control-allow-origin: http://localhost:3000` dan preflight
OPTIONS 200. `npm run build` di `web/` juga berhasil dan halaman
http://localhost:3000 tersaji (judul “Mata kuliah”, total SKS 0/22,
formulir tambah).

Data masih di list Python dan hilang saat server dimatikan; P12
memindahkannya ke PostgreSQL.
