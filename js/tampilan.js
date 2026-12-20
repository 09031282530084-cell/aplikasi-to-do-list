// bagian tampilan, tugasnya menggambar elemen dan memanggil aksi yang diberikan app.js
const Tampilan = {
  buatEl(tag, kelas, teks) {
    const el = document.createElement(tag);
    if (kelas) el.className = kelas;
    if (teks) el.textContent = teks; // textContent supaya teks dari pengguna tidak dibaca sebagai HTML
    return el;
  },

  buatTombol(teks, kelas, labelAria, klik) {
    const tombol = this.buatEl("button", kelas, teks);
    tombol.type = "button";
    tombol.setAttribute("aria-label", labelAria);
    tombol.addEventListener("click", klik);
    return tombol;
  },

  formatTanggal(teks) {
    return new Date(teks + "T00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  },

  buatItem(t, ctx) {
    const li = this.buatEl("li", "tugas" + (t.selesai ? " selesai" : ""));
    li.dataset.prioritas = t.prioritas;

    const cek = document.createElement("input");
    cek.type = "checkbox";
    cek.checked = t.selesai;
    cek.setAttribute("aria-label", "Tandai selesai " + t.judul);
    cek.addEventListener("change", () => ctx.aksi.ubahStatus(t.id, cek.checked));

    const meta = this.buatEl("div", "meta");
    meta.append(
      this.buatEl("span", "chip", t.kategori),
      this.buatEl("span", "chip " + t.prioritas.toLowerCase(), "Prioritas " + t.prioritas)
    );
    if (t.tenggat) {
      const telat = !t.selesai && t.tenggat < ctx.hariIni;
      const label = (telat ? "Lewat tenggat " : "Tenggat ") + this.formatTanggal(t.tenggat);
      meta.append(this.buatEl("span", "chip" + (telat ? " telat" : ""), label));
    }

    const isi = this.buatEl("div", "isi");
    isi.append(this.buatEl("span", "judul", t.judul), meta);

    const aksi = this.buatEl("div", "aksi");
    aksi.append(
      this.buatTombol("Ubah", "kecil", "Ubah " + t.judul, () => ctx.aksi.mulaiEdit(t.id)),
      this.buatTombol("Hapus", "kecil bahaya", "Hapus " + t.judul, () => ctx.aksi.hapus(t.id))
    );

    li.append(cek, isi, aksi);
    return li;
  },

  render(wadah, daftar, ctx) {
    wadah.replaceChildren(...daftar.map((t) => this.buatItem(t, ctx)));
  },

  ringkasan(teksEl, barEl, semua) {
    const selesai = semua.filter((t) => t.selesai).length;
    teksEl.textContent = semua.length === 0 ? "Belum ada tugas" : selesai + " dari " + semua.length + " tugas selesai";
    barEl.style.width = (semua.length ? (selesai / semua.length) * 100 : 0) + "%";
  },

  // mengisi dialog ubah dengan data tugas lalu menampilkannya
  bukaEdit(dialog, t) {
    dialog.dataset.id = t.id;
    dialog.querySelector("#editJudul").value = t.judul;
    dialog.querySelector("#editKategori").value = t.kategori;
    dialog.querySelector("#editPrioritas").value = t.prioritas;
    dialog.querySelector("#editTenggat").value = t.tenggat;
    dialog.querySelector("#galatEdit").textContent = "";
    dialog.showModal();
    dialog.querySelector("#editJudul").focus();
  },

  // pesan singkat di bawah layar, boleh punya satu tombol aksi seperti Batalkan
  toast(el, pesan, labelAksi, aksi) {
    clearTimeout(this.timerToast);
    el.replaceChildren(this.buatEl("span", "", pesan));
    if (labelAksi) {
      const tombol = this.buatEl("button", "", labelAksi);
      tombol.type = "button";
      tombol.addEventListener("click", () => { el.hidden = true; aksi(); });
      el.append(tombol);
    }
    el.hidden = false;
    this.timerToast = setTimeout(() => { el.hidden = true; }, 5000);
  }
};
