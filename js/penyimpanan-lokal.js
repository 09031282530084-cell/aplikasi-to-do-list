// penyimpanan di browser (localStorage), punya fungsi yang sama dengan PenyimpananApi
// sehingga app.js tidak perlu tahu data disimpan di mana
class PenyimpananLokal {
  #kunci;

  constructor(kunci = "daftar-keinginan-v2") {
    this.#kunci = kunci;
    this.nama = "browser";
  }

  #baca() {
    try {
      const data = JSON.parse(localStorage.getItem(this.#kunci));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  #tulis(daftar) {
    try {
      localStorage.setItem(this.#kunci, JSON.stringify(daftar));
    } catch {
      throw new Error("Browser menolak menyimpan data, coba matikan mode private");
    }
  }

  async semua() {
    return this.#baca();
  }

  async tambah(data) {
    const sekarang = new Date().toISOString();
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const tugas = { id, ...data, selesai: false, dibuat: sekarang, diubah: sekarang };
    this.#tulis([tugas, ...this.#baca()]);
    return tugas;
  }

  async ubah(id, perubahan) {
    const daftar = this.#baca();
    const posisi = daftar.findIndex((t) => t.id === id);
    if (posisi < 0) throw new Error("Tugas tidak ditemukan");
    daftar[posisi] = { ...daftar[posisi], ...perubahan, diubah: new Date().toISOString() };
    this.#tulis(daftar);
    return daftar[posisi];
  }

  async hapus(id) {
    this.#tulis(this.#baca().filter((t) => t.id !== id));
  }

  async hapusSelesai() {
    this.#tulis(this.#baca().filter((t) => !t.selesai));
  }
}
