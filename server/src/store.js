// penyimpanan tugas ke file JSON, bagian lain tidak perlu tahu cara datanya disimpan
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

class TugasStore {
  #berkas;
  #antrean = Promise.resolve();

  constructor(berkas) {
    this.#berkas = berkas;
  }

  async #baca() {
    try {
      return JSON.parse(await fs.readFile(this.#berkas, "utf8"));
    } catch (e) {
      if (e.code === "ENOENT") return [];
      throw e;
    }
  }

  async #tulis(daftar) {
    await fs.mkdir(path.dirname(this.#berkas), { recursive: true });
    const sementara = this.#berkas + ".tmp";
    await fs.writeFile(sementara, JSON.stringify(daftar, null, 2));
    await fs.rename(sementara, this.#berkas); // diganti sekaligus supaya file tidak pernah setengah tertulis
  }

  // operasi yang mengubah data dijalankan satu per satu supaya tidak saling menimpa
  #antre(kerja) {
    const hasil = this.#antrean.then(kerja);
    this.#antrean = hasil.catch(() => {});
    return hasil;
  }

  async semua({ status = "semua", q = "" } = {}) {
    const kata = q.trim().toLowerCase();
    return (await this.#baca())
      .filter((t) => status === "semua" || (status === "selesai") === t.selesai)
      .filter((t) => t.judul.toLowerCase().includes(kata))
      .sort((a, b) => b.dibuat.localeCompare(a.dibuat));
  }

  async cari(id) {
    return (await this.#baca()).find((t) => t.id === id) ?? null;
  }

  tambah(data) {
    return this.#antre(async () => {
      const sekarang = new Date().toISOString();
      const tugas = { id: crypto.randomUUID(), ...data, selesai: false, dibuat: sekarang, diubah: sekarang };
      await this.#tulis([tugas, ...(await this.#baca())]);
      return tugas;
    });
  }

  ubah(id, perubahan) {
    return this.#antre(async () => {
      const daftar = await this.#baca();
      const posisi = daftar.findIndex((t) => t.id === id);
      if (posisi < 0) return null;
      daftar[posisi] = { ...daftar[posisi], ...perubahan, diubah: new Date().toISOString() };
      await this.#tulis(daftar);
      return daftar[posisi];
    });
  }

  hapus(id) {
    return this.#antre(async () => {
      const daftar = await this.#baca();
      const sisa = daftar.filter((t) => t.id !== id);
      if (sisa.length === daftar.length) return false;
      await this.#tulis(sisa);
      return true;
    });
  }

  hapusSelesai() {
    return this.#antre(async () => {
      const daftar = await this.#baca();
      const sisa = daftar.filter((t) => !t.selesai);
      await this.#tulis(sisa);
      return daftar.length - sisa.length;
    });
  }
}

module.exports = { TugasStore };
