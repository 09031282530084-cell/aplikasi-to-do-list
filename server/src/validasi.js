// aturan data tugas, semua data dari pengguna diperiksa di sini sebelum disimpan
const KATEGORI = ["Kuliah", "Organisasi", "Usaha", "Pribadi"];
const PRIORITAS = ["Rendah", "Sedang", "Tinggi"];
const BATAS_JUDUL = 120;

function tanggalValid(teks) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(teks)) return false;
  const tanggal = new Date(teks + "T00:00:00Z");
  return !Number.isNaN(tanggal.getTime()) && tanggal.toISOString().slice(0, 10) === teks;
}

// parsial dipakai untuk PATCH, jadi hanya kolom yang dikirim yang diperiksa
function periksaTugas(input, { parsial = false } = {}) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { galat: { body: "Body harus berupa objek JSON" } };
  }

  const data = {};
  const galat = {};
  const dikirim = (kolom) => Object.hasOwn(input, kolom);

  if (!parsial || dikirim("judul")) {
    const judul = typeof input.judul === "string" ? input.judul.trim() : "";
    if (judul.length === 0 || judul.length > BATAS_JUDUL) {
      galat.judul = `Nama tugas wajib diisi dan maksimal ${BATAS_JUDUL} karakter`;
    } else {
      data.judul = judul;
    }
  }

  if (!parsial || dikirim("kategori")) {
    const kategori = dikirim("kategori") ? input.kategori : "Pribadi";
    if (KATEGORI.includes(kategori)) data.kategori = kategori;
    else galat.kategori = `Kategori harus salah satu dari ${KATEGORI.join(", ")}`;
  }

  if (!parsial || dikirim("prioritas")) {
    const prioritas = dikirim("prioritas") ? input.prioritas : "Sedang";
    if (PRIORITAS.includes(prioritas)) data.prioritas = prioritas;
    else galat.prioritas = `Prioritas harus salah satu dari ${PRIORITAS.join(", ")}`;
  }

  if (!parsial || dikirim("tenggat")) {
    const tenggat = dikirim("tenggat") ? input.tenggat : "";
    if (tenggat === "" || (typeof tenggat === "string" && tanggalValid(tenggat))) data.tenggat = tenggat;
    else galat.tenggat = "Tenggat harus kosong atau berformat YYYY-MM-DD yang valid";
  }

  if (parsial && dikirim("selesai")) {
    if (typeof input.selesai === "boolean") data.selesai = input.selesai;
    else galat.selesai = "Status selesai harus true atau false";
  }

  return Object.keys(galat).length > 0 ? { galat } : { data };
}

module.exports = { periksaTugas, KATEGORI, PRIORITAS };
