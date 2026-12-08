import styles from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks, diambil, onAmbil }) {
  return (
    <article className={styles.kartu}>
      <h2>{nama}</h2>
      <p>
        {kode} · {sks} SKS
      </p>
      <button type="button" onClick={onAmbil}>
        {diambil ? "Batal ambil" : "Ambil mata kuliah"}
      </button>
    </article>
  );
}
