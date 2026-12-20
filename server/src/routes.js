// daftar endpoint API, setiap endpoint mengembalikan { status, data } dan server.js yang mengirimnya
const { GalatHttp } = require("./galat");
const { periksaTugas } = require("./validasi");

const STATUS_SAH = ["semua", "aktif", "selesai"];

function metodeTidakBoleh(diizinkan) {
  return new GalatHttp(405, "METODE_TIDAK_DIIZINKAN", "Metode HTTP tidak diizinkan untuk alamat ini", null, { Allow: diizinkan.join(", ") });
}

function ambilTugasAtauGagal(tugas) {
  if (!tugas) throw new GalatHttp(404, "TUGAS_TIDAK_DITEMUKAN", "Tugas tidak ditemukan");
  return tugas;
}

function validasiAtauGagal(input, opsi) {
  const hasil = periksaTugas(input, opsi);
  if (hasil.galat) throw new GalatHttp(400, "DATA_TIDAK_VALID", "Data tugas tidak valid", hasil.galat);
  return hasil.data;
}

async function tanganiApi({ method, url, store, ambilBody }) {
  const jalur = url.pathname.replace(/\/+$/, "");
  const cocokId = jalur.match(/^\/api\/tugas\/([^/]+)$/);

  if (jalur === "/api/health") {
    if (method !== "GET") throw metodeTidakBoleh(["GET"]);
    return { status: 200, data: { status: "ok" } };
  }

  if (jalur === "/api/tugas") {
    if (method === "GET") {
      const status = url.searchParams.get("status") ?? "semua";
      if (!STATUS_SAH.includes(status)) {
        throw new GalatHttp(400, "FILTER_TIDAK_VALID", `Nilai status harus salah satu dari ${STATUS_SAH.join(", ")}`);
      }
      return { status: 200, data: await store.semua({ status, q: url.searchParams.get("q") ?? "" }) };
    }
    if (method === "POST") {
      const data = validasiAtauGagal(await ambilBody());
      return { status: 201, data: await store.tambah(data) };
    }
    if (method === "DELETE") {
      if (url.searchParams.get("status") !== "selesai") {
        throw new GalatHttp(400, "FILTER_TIDAK_VALID", "Hapus massal hanya mendukung ?status=selesai");
      }
      return { status: 200, data: { dihapus: await store.hapusSelesai() } };
    }
    throw metodeTidakBoleh(["GET", "POST", "DELETE"]);
  }

  if (cocokId) {
    const id = decodeURIComponent(cocokId[1]);
    if (method === "GET") return { status: 200, data: ambilTugasAtauGagal(await store.cari(id)) };
    if (method === "PATCH") {
      const perubahan = validasiAtauGagal(await ambilBody(), { parsial: true });
      return { status: 200, data: ambilTugasAtauGagal(await store.ubah(id, perubahan)) };
    }
    if (method === "DELETE") {
      ambilTugasAtauGagal((await store.hapus(id)) || null);
      return { status: 204, data: null };
    }
    throw metodeTidakBoleh(["GET", "PATCH", "DELETE"]);
  }

  throw new GalatHttp(404, "ALAMAT_TIDAK_DIKENAL", "Alamat API tidak dikenal");
}

module.exports = { tanganiApi };
