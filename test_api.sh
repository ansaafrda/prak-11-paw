#!/bin/bash
# Uji API KRS di http://127.0.0.1:8000 — jalankan saat server fastapi dev sudah menyala.
B=http://127.0.0.1:8000
t() { echo; echo "=== $1 ==="; shift; "$@"; }
t "1. GET /" curl -s $B/
t "2. GET /matkul (batas bawaan 5+A=6)" curl -s $B/matkul
t "3. GET /matkul?sks=3" curl -s "$B/matkul?sks=3"
t "4. GET /matkul?sks=2" curl -s "$B/matkul?sks=2"
t "5. GET /matkul?batas=2" curl -s "$B/matkul?batas=2"
t "6. GET /matkul/IF25-22014" curl -s -w "\nHTTP %{http_code}\n" $B/matkul/IF25-22014
t "7. GET /matkul/IF25-99999 (404)" curl -s -w "\nHTTP %{http_code}\n" $B/matkul/IF25-99999
t "8. GET /matkul?sks=tiga (422)" curl -s -w "\nHTTP %{http_code}\n" "$B/matkul?sks=tiga"
t "9. GET /halo/Annisa" curl -s $B/halo/Annisa
t "10. POST /matkul valid (201)" curl -s -w "\nHTTP %{http_code}\n" -X POST $B/matkul -H "Content-Type: application/json" -d '{"kode":"IF25-21020","nama":"Jaringan Komputer","sks":3}'
t "11. POST /matkul kode sudah ada (409)" curl -s -w "\nHTTP %{http_code}\n" -X POST $B/matkul -H "Content-Type: application/json" -d '{"kode":"IF25-21020","nama":"Jaringan Komputer","sks":3}'
t "12a. POST body salah: kode tidak berpola IF00-00000 (422)" curl -s -w "\nHTTP %{http_code}\n" -X POST $B/matkul -H "Content-Type: application/json" -d '{"kode":"PAW-123","nama":"Pengembangan Aplikasi Web","sks":3}'
t "12b. POST body salah: nama kurang dari 3 huruf (422)" curl -s -w "\nHTTP %{http_code}\n" -X POST $B/matkul -H "Content-Type: application/json" -d '{"kode":"IF25-21030","nama":"AI","sks":3}'
t "12c. POST body salah: SKS 9 (422)" curl -s -w "\nHTTP %{http_code}\n" -X POST $B/matkul -H "Content-Type: application/json" -d '{"kode":"IF25-21030","nama":"Kecerdasan Buatan","sks":9}'
t "12d. POST body salah: SKS diisi teks (422)" curl -s -w "\nHTTP %{http_code}\n" -X POST $B/matkul -H "Content-Type: application/json" -d '{"kode":"IF25-21030","nama":"Kecerdasan Buatan","sks":"tiga"}'
t "13. PUT /matkul/IF25-21020 (200)" curl -s -w "\nHTTP %{http_code}\n" -X PUT $B/matkul/IF25-21020 -H "Content-Type: application/json" -d '{"kode":"IF25-21020","nama":"Jaringan Komputer Lanjut","sks":2}'
t "14. PUT /matkul/IF25-99999 (404)" curl -s -w "\nHTTP %{http_code}\n" -X PUT $B/matkul/IF25-99999 -H "Content-Type: application/json" -d '{"kode":"IF25-99999","nama":"Tidak Ada","sks":3}'
t "15. DELETE /matkul/IF25-21020 (204)" curl -s -w "\nHTTP %{http_code}\n" -X DELETE $B/matkul/IF25-21020
t "16. DELETE lagi (404)" curl -s -w "\nHTTP %{http_code}\n" -X DELETE $B/matkul/IF25-21020
t "17. GET /matkul setelah hapus (kembali 4 data)" curl -s $B/matkul
t "18. CORS: header untuk Origin http://localhost:3000" curl -s -i -H "Origin: http://localhost:3000" $B/matkul | head -n 20
t "19. CORS preflight OPTIONS" curl -s -i -X OPTIONS $B/matkul -H "Origin: http://localhost:3000" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type" | head -n 20
