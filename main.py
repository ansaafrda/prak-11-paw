"""API KRS — Praktikum 11, Kerangka Kerja FastAPI.

Annisa Afrida — NIM 124140121
A = digit terakhir NIM = 1  -> batas bawaan GET /matkul = 5 + A = 6
B = digit kedua dari belakang = 2 (dipakai di halaman KRS P7: batas 20 + B = 22 SKS)

Jalankan dari folder ini:
    python -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    fastapi dev main.py
Lalu buka http://127.0.0.1:8000/docs

Data disimpan di list Python dan hilang saat server dimatikan;
P12 memindahkannya ke PostgreSQL.
"""

from fastapi import FastAPI, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# A = 1, jadi batas bawaan = 5 + 1 = 6
BATAS_BAWAAN = 5 + 1

app = FastAPI(title="API KRS")

# CORS untuk halaman Next.js P7 di http://localhost:3000.
# Tanpa ini, browser memblokir fetch dari localhost:3000 ke localhost:8000
# ("blocked by CORS policy: No 'Access-Control-Allow-Origin' header").
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]


class MatkulIn(BaseModel):
    """Body untuk POST/PUT: kode berpola IF00-00000, nama min. 3 huruf, SKS 1-6."""

    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$", examples=["IF25-22014"])
    nama: str = Field(min_length=3, examples=["Pengembangan Aplikasi Web"])
    sks: int = Field(ge=1, le=6, examples=[3])


class MatkulOut(MatkulIn):
    """Respons mata kuliah (sama bentuknya dengan MatkulIn)."""


def _cari(kode: str) -> dict | None:
    for matkul in DATA:
        if matkul["kode"] == kode:
            return matkul
    return None


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A = 6)
@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(
    sks: int | None = Query(default=None, ge=1, le=6),
    batas: int = Query(default=BATAS_BAWAAN, ge=1),
):
    hasil = [m for m in DATA if sks is None or m["sks"] == sks]
    return hasil[:batas]


# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str):
    matkul = _cari(kode)
    if matkul is None:
        raise HTTPException(
            status_code=404, detail=f"Mata kuliah dengan kode {kode} tidak ditemukan"
        )
    return matkul


@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}!"}


# TODO 3: model MatkulIn dan POST /matkul (201, 409 bila kode sudah ada)
@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(matkul: MatkulIn):
    if _cari(matkul.kode) is not None:
        raise HTTPException(
            status_code=409, detail=f"Mata kuliah dengan kode {matkul.kode} sudah ada"
        )
    DATA.append(matkul.model_dump())
    return matkul


# TODO 4: PUT /matkul/{kode} dan DELETE /matkul/{kode} (204)
@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, matkul: MatkulIn):
    lama = _cari(kode)
    if lama is None:
        raise HTTPException(
            status_code=404, detail=f"Mata kuliah dengan kode {kode} tidak ditemukan"
        )
    # Kode di URL yang berlaku; nama dan SKS diambil dari body.
    lama.update({"kode": kode, "nama": matkul.nama, "sks": matkul.sks})
    return lama


@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str):
    matkul = _cari(kode)
    if matkul is None:
        raise HTTPException(
            status_code=404, detail=f"Mata kuliah dengan kode {kode} tidak ditemukan"
        )
    DATA.remove(matkul)
    return Response(status_code=204)
