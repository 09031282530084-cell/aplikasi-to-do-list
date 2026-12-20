const KUNCI_PENYIMPANAN = "todolist_olivia_v1";

const dataAwalContoh = [
  {
    id: "1",
    judul: "Menyelesaikan studi kasus aplikasi pengatur jadwal",
    kategori: "Kuliah",
    prioritas: "Tinggi",
    tenggat: "",
    selesai: false
  },
  {
    id: "2",
    judul: "Menyiapkan jadwal latihan UKM seni",
    kategori: "Organisasi",
    prioritas: "Sedang",
    tenggat: "",
    selesai: true
  }
];

/**
 * Membaca daftar tugas dari localStorage.
 * Jika belum pernah tersimpan, mengembalikan data contoh awal.
 * @returns {Array<object>}
 */
export function muatTugas() {
  try {
    const mentah = localStorage.getItem(KUNCI_PENYIMPANAN);
    if (mentah === null) return dataAwalContoh;
    const hasil = JSON.parse(mentah);
    return Array.isArray(hasil) ? hasil : [];
  } catch (e) {
    return [];
  }
}

/**
 * Menyimpan array daftar tugas ke localStorage.
 * @param {Array<object>} daftar
 */
export function simpanTugas(daftar) {
  try {
    localStorage.setItem(KUNCI_PENYIMPANAN, JSON.stringify(daftar));
  } catch (e) {
    // Abaikan jika akses penyimpanan dibatasi browser
  }
}
