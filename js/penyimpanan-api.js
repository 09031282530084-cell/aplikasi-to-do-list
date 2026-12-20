// penyimpanan lewat backend REST API, fungsinya sama dengan PenyimpananLokal
class PenyimpananApi {
  #alamat;

  constructor(alamat) {
    this.#alamat = alamat.replace(/\/+$/, "");
    this.nama = "server";
  }

  // memeriksa apakah backend hidup, dipakai saat aplikasi pertama dibuka
  static async tersedia(alamat, batasMs) {
    try {
      const res = await fetch(alamat.replace(/\/+$/, "") + "/health", { signal: AbortSignal.timeout(batasMs) });
      return res.ok && (await res.json()).data?.status === "ok";
    } catch {
      return false;
    }
  }

  async #kirim(jalur, opsi = {}) {
    let res;
    try {
      res = await fetch(this.#alamat + jalur, { headers: { "Content-Type": "application/json" }, ...opsi });
    } catch {
      throw new Error("Server tidak bisa dihubungi, coba lagi sebentar yaa");
    }
    if (res.status === 204) return null;
    const isi = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(isi.galat?.rincian ? Object.values(isi.galat.rincian)[0] : isi.galat?.pesan || "Permintaan gagal");
    return isi.data;
  }

  semua() { return this.#kirim("/tugas"); }
  tambah(data) { return this.#kirim("/tugas", { method: "POST", body: JSON.stringify(data) }); }
  ubah(id, perubahan) { return this.#kirim("/tugas/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify(perubahan) }); }
  hapus(id) { return this.#kirim("/tugas/" + encodeURIComponent(id), { method: "DELETE" }); }
  hapusSelesai() { return this.#kirim("/tugas?status=selesai", { method: "DELETE" }); }
}
