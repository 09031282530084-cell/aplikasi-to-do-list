// bagian utama, menyimpan data tugas dan menghubungkan form, penyimpanan, dan tampilan
(async function () {
  const BATAS_JUDUL = 120;
  const URUTAN_PRIORITAS = { Tinggi: 0, Sedang: 1, Rendah: 2 };
  const PESAN_KOSONG = {
    belumAda: "Belum ada tugas, yuk tambah satu dulu ✨",
    tidakCocok: "Tidak ada tugas yang cocok dengan filter atau pencarianmu"
  };

  const $ = (id) => document.getElementById(id);
  const form = $("formTugas");
  const dialog = $("dialogEdit");
  const tombolFilter = document.querySelectorAll(".filter");

  let repo;
  let daftar = [];
  const tampil = { status: "semua", kata: "", urutan: "terbaru" };

  // tanggal hari ini yyyy-mm-dd sesuai jam di perangkat
  function hariIni() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  // memakai backend kalau hidup, kalau tidak memakai penyimpanan browser
  async function pilihPenyimpanan() {
    if (KONFIG.apiUrl && (await PenyimpananApi.tersedia(KONFIG.apiUrl, KONFIG.batasWaktuMs))) {
      return new PenyimpananApi(KONFIG.apiUrl);
    }
    return new PenyimpananLokal();
  }

  function periksaJudul(teks) {
    if (!teks) return "Nama tugas belum diisi yaa";
    if (teks.length > BATAS_JUDUL) return "Nama tugas maksimal " + BATAS_JUDUL + " karakter";
    return "";
  }

  // menjalankan satu aksi lalu memuat ulang daftar, galat apa pun jadi pesan ramah
  async function jalankan(kerja) {
    try {
      await kerja();
      daftar = await repo.semua();
      tampilkan();
      return true;
    } catch (e) {
      Tampilan.toast($("toast"), e.message || "Ada yang salah, coba lagi yaa");
      return false;
    }
  }

  async function pulihkan(t) {
    const baru = await repo.tambah({ judul: t.judul, kategori: t.kategori, prioritas: t.prioritas, tenggat: t.tenggat });
    if (t.selesai) await repo.ubah(baru.id, { selesai: true });
  }

  const aksi = {
    ubahStatus: (id, selesai) => jalankan(() => repo.ubah(id, { selesai })),
    mulaiEdit: (id) => Tampilan.bukaEdit(dialog, daftar.find((t) => t.id === id)),
    hapus: async (id) => {
      const tugas = daftar.find((t) => t.id === id);
      if (await jalankan(() => repo.hapus(id))) {
        Tampilan.toast($("toast"), "Tugas dihapus", "Batalkan", () => jalankan(() => pulihkan(tugas)));
      }
    }
  };

  function urutkan(daftarTugas) {
    const salinan = [...daftarTugas];
    if (tampil.urutan === "prioritas") {
      salinan.sort((a, b) => URUTAN_PRIORITAS[a.prioritas] - URUTAN_PRIORITAS[b.prioritas]);
    } else if (tampil.urutan === "tenggat") {
      salinan.sort((a, b) => (a.tenggat || "9999").localeCompare(b.tenggat || "9999"));
    } else {
      salinan.sort((a, b) => b.dibuat.localeCompare(a.dibuat));
    }
    return salinan;
  }

  function tampilkan() {
    const kata = tampil.kata.trim().toLowerCase();
    const tersaring = daftar.filter((t) => {
      if (tampil.status === "aktif" && t.selesai) return false;
      if (tampil.status === "selesai" && !t.selesai) return false;
      return t.judul.toLowerCase().includes(kata);
    });

    Tampilan.render($("daftarTugas"), urutkan(tersaring), { hariIni: hariIni(), aksi });
    $("pesanKosong").hidden = tersaring.length > 0;
    $("pesanKosong").textContent = daftar.length === 0 ? PESAN_KOSONG.belumAda : PESAN_KOSONG.tidakCocok;
    $("hapusSelesai").hidden = !daftar.some((t) => t.selesai);
    Tampilan.ringkasan($("teksRingkasan"), $("barIsi"), daftar);
  }

  // Create
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const judul = $("inputJudul").value.trim();
    $("galatJudul").textContent = periksaJudul(judul);
    if ($("galatJudul").textContent) return;

    const data = { judul, kategori: $("inputKategori").value, prioritas: $("inputPrioritas").value, tenggat: $("inputTenggat").value };
    if (await jalankan(() => repo.tambah(data))) {
      form.reset();
      $("inputJudul").focus();
    }
  });

  // Update lewat dialog
  $("formEdit").addEventListener("submit", async (e) => {
    e.preventDefault();
    const judul = $("editJudul").value.trim();
    $("galatEdit").textContent = periksaJudul(judul);
    if ($("galatEdit").textContent) return;

    const perubahan = { judul, kategori: $("editKategori").value, prioritas: $("editPrioritas").value, tenggat: $("editTenggat").value };
    if (await jalankan(() => repo.ubah(dialog.dataset.id, perubahan))) dialog.close();
  });
  $("batalEdit").addEventListener("click", () => dialog.close());

  $("hapusSelesai").addEventListener("click", () => {
    if (window.confirm("Hapus semua tugas yang sudah selesai?")) jalankan(() => repo.hapusSelesai());
  });

  $("inputCari").addEventListener("input", (e) => { tampil.kata = e.target.value; tampilkan(); });
  $("pilihUrutan").addEventListener("change", (e) => { tampil.urutan = e.target.value; tampilkan(); });
  tombolFilter.forEach((tombol) => {
    tombol.addEventListener("click", () => {
      tombolFilter.forEach((t) => t.setAttribute("aria-pressed", String(t === tombol)));
      tampil.status = tombol.dataset.status;
      tampilkan();
    });
  });

  // mulai
  repo = await pilihPenyimpanan();
  $("lencanaMode").textContent = repo.nama === "server" ? "🌐 Data tersimpan di server" : "💾 Data tersimpan di browser ini";
  await jalankan(async () => {});
})();
