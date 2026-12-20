/**
 * Membuat elemen HTML secara ringkas.
 */
function buatEl(tag, kelas, teks) {
  const el = document.createElement(tag);
  if (kelas) el.className = kelas;
  if (teks) el.textContent = teks;
  return el;
}

/**
 * Memformat tanggal YYYY-MM-DD ke format tampilan Indonesia.
 */
function formatTanggal(tgl) {
  if (!tgl) return "";
  const bagian = tgl.split("-");
  if (bagian.length !== 3) return tgl;
  const bulan = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ];
  const indeksBulan = parseInt(bagian[1], 10) - 1;
  return bagian[2] + " " + (bulan[indeksBulan] || bagian[1]) + " " + bagian[0];
}

/**
 * Memperbarui angka statistik di bagian atas dan tombol hapus selesai.
 */
export function perbaruiStatistik(daftar) {
  const total = daftar.length;
  const selesai = daftar.filter(function (t) { return t.selesai; }).length;
  const aktif = total - selesai;

  document.getElementById("statTotal").textContent = String(total);
  document.getElementById("statAktif").textContent = String(aktif);
  document.getElementById("statSelesai").textContent = String(selesai);

  const tombolHapusSelesai = document.getElementById("tombolHapusSelesai");
  if (tombolHapusSelesai) {
    tombolHapusSelesai.hidden = selesai === 0;
  }
}

/**
 * Merender daftar tugas sesuai filter status dan kata kunci pencarian.
 */
export function renderDaftar(daftar, status, kataKunci, aksi) {
  const wadah = document.getElementById("daftarTugas");
  const keadaanKosong = document.getElementById("keadaanKosong");
  const infoDaftar = document.getElementById("infoDaftar");

  const tersaring = daftar.filter(function (item) {
    const cocokStatus =
      status === "semua" ||
      (status === "aktif" && !item.selesai) ||
      (status === "selesai" && item.selesai);

    const cocokCari = !kataKunci || item.judul.toLowerCase().includes(kataKunci);
    return cocokStatus && cocokCari;
  });

  wadah.innerHTML = "";

  if (tersaring.length === 0) {
    keadaanKosong.hidden = false;
    infoDaftar.textContent = "Menampilkan 0 tugas.";
    return;
  }

  keadaanKosong.hidden = true;
  infoDaftar.textContent = "Menampilkan " + tersaring.length + " dari " + daftar.length + " tugas.";

  const fragmen = document.createDocumentFragment();

  tersaring.forEach(function (item) {
    const li = buatEl("li", "item-tugas" + (item.selesai ? " selesai" : ""));

    const kiri = buatEl("div", "kiri-tugas");
    const cek = document.createElement("input");
    cek.type = "checkbox";
    cek.className = "cek-tugas";
    cek.checked = item.selesai;
    cek.setAttribute("aria-label", "Tandai tugas " + item.judul + " selesai");
    cek.addEventListener("change", function () {
      aksi.onToggleSelesai(item.id);
    });

    const info = buatEl("div", "info-tugas");
    const judul = buatEl("p", "judul-tugas", item.judul);
    const meta = buatEl("div", "meta-tugas");

    const kelasPrioritas = "prioritas-" + item.prioritas.toLowerCase();
    meta.appendChild(buatEl("span", "lencana " + kelasPrioritas, item.prioritas));
    meta.appendChild(buatEl("span", "lencana", item.kategori));

    if (item.selesai) {
      meta.appendChild(buatEl("span", "lencana status-selesai", "Sudah Dikerjakan"));
    }

    if (item.tenggat) {
      meta.appendChild(buatEl("span", "teks-tenggat", "Tenggat " + formatTanggal(item.tenggat)));
    }

    info.append(judul, meta);
    kiri.append(cek, info);

    const kanan = buatEl("div", "aksi-tugas");
    const btnEdit = buatEl("button", "tombol kecil sekunder", "Ubah");
    btnEdit.type = "button";
    btnEdit.addEventListener("click", function () {
      aksi.onBukaEdit(item);
    });

    const btnHapus = buatEl("button", "tombol kecil bahaya", "Hapus");
    btnHapus.type = "button";
    btnHapus.addEventListener("click", function () {
      aksi.onHapus(item.id);
    });

    kanan.append(btnEdit, btnHapus);
    li.append(kiri, kanan);
    fragmen.appendChild(li);
  });

  wadah.appendChild(fragmen);
}
