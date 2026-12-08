"use client";

// Halaman KRS P7 yang disambungkan ke API FastAPI P11.
// A = 1, B = 2 (NIM 124140121): batas ambil 20 + B = 22 SKS.
// Data diambil dari http://localhost:8000/matkul, bukan lagi /matkul.json.
// Sebelum CORS dipasang, fetch ini diblokir browser:
// "blocked by CORS policy: No 'Access-Control-Allow-Origin' header".
// Sesudah CORSMiddleware dipasang di main.py, data tampil dan form bisa POST.
import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API = "http://localhost:8000/matkul";
const BATAS_SKS = 20 + 2; // 20 + B

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [gagal, setGagal] = useState("");
  const [diambil, setDiambil] = useState([]);
  const [form, setForm] = useState({ kode: "", nama: "", sks: "" });
  // Pesan 422 per kolom, diambil dari detail[0].msg respons FastAPI.
  const [pesanKolom, setPesanKolom] = useState({});
  const [pesanUmum, setPesanUmum] = useState("");

  async function muatMatkul() {
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error(`API membalas ${res.status}`);
      setMatkul(await res.json());
      setGagal("");
    } catch (err) {
      setGagal(`Gagal memuat data: ${err.message}`);
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    muatMatkul();
  }, []);

  const totalDiambil = matkul
    .filter((m) => diambil.includes(m.kode))
    .reduce((total, m) => total + m.sks, 0);

  function toggleAmbil(m) {
    if (diambil.includes(m.kode)) {
      setDiambil(diambil.filter((k) => k !== m.kode));
    } else if (totalDiambil + m.sks <= BATAS_SKS) {
      setDiambil([...diambil, m.kode]);
    }
  }

  async function tambahMatkul(e) {
    e.preventDefault();
    setPesanKolom({});
    setPesanUmum("");
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sks: Number(form.sks) }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 201) {
      setPesanUmum(`Berhasil: ${data.kode} ditambahkan.`);
      setForm({ kode: "", nama: "", sks: "" });
      muatMatkul();
      return;
    }
    if (res.status === 422 && Array.isArray(data.detail)) {
      // detail[0].loc = ["body", "kode"] dst; tampilkan msg di dekat kolomnya.
      const perKolom = {};
      for (const item of data.detail) {
        const kolom = item.loc[item.loc.length - 1];
        perKolom[kolom] = item.msg;
      }
      setPesanKolom(perKolom);
      setPesanUmum("Periksa lagi isian formulir di bawah ini.");
      return;
    }
    // 409 (kode sudah ada) dan galat lain: tampilkan detail-nya.
    setPesanUmum(typeof data.detail === "string" ? data.detail : "Gagal menambahkan mata kuliah.");
  }

  return (
    <main>
      <h1>Mata kuliah</h1>
      <p>
        Total SKS diambil: {totalDiambil} / {BATAS_SKS} SKS
      </p>

      {memuat && <p>Memuat...</p>}
      {gagal && <p role="alert">{gagal}</p>}
      {!memuat &&
        matkul.map((m) => (
          <KartuMatkul
            key={m.kode}
            kode={m.kode}
            nama={m.nama}
            sks={m.sks}
            diambil={diambil.includes(m.kode)}
            onAmbil={() => toggleAmbil(m)}
          />
        ))}

      <h2>Tambah mata kuliah</h2>
      {pesanUmum && <p role="alert">{pesanUmum}</p>}
      <form onSubmit={tambahMatkul}>
        <p>
          <label>
            Kode (contoh IF25-22014)
            <br />
            <input
              value={form.kode}
              onChange={(e) => setForm({ ...form, kode: e.target.value })}
            />
          </label>
          {pesanKolom.kode && <span role="alert"> {pesanKolom.kode}</span>}
        </p>
        <p>
          <label>
            Nama
            <br />
            <input
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
            />
          </label>
          {pesanKolom.nama && <span role="alert"> {pesanKolom.nama}</span>}
        </p>
        <p>
          <label>
            SKS (1-6)
            <br />
            <input
              type="number"
              value={form.sks}
              onChange={(e) => setForm({ ...form, sks: e.target.value })}
            />
          </label>
          {pesanKolom.sks && <span role="alert"> {pesanKolom.sks}</span>}
        </p>
        <button type="submit">Tambah</button>
      </form>
    </main>
  );
}
