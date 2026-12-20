// Titik masuk utama aplikasi To Do List
import { muatTugas, simpanTugas } from "./modules/penyimpanan.js";
import { renderDaftar, perbaruiStatistik } from "./modules/tampilan.js";

let daftarTugas = muatTugas();
let filterStatus = "semua";
let kataKunci = "";

const formTambah = document.getElementById("formTambahTugas");
const inputJudul = document.getElementById("inputJudul");
const inputKategori = document.getElementById("inputKategori");
const inputPrioritas = document.getElementById("inputPrioritas");
const inputTenggat = document.getElementById("inputTenggat");
const galatJudul = document.getElementById("galatJudul");

const inputCari = document.getElementById("inputCari");
const tombolTab = document.querySelectorAll(".tombol-tab");
const tombolHapusSelesai = document.getElementById("tombolHapusSelesai");

const dialogEdit = document.getElementById("dialogEdit");
const formEdit = document.getElementById("formEditTugas");
const batalEditBtn = document.getElementById("batalEditBtn");
const editId = document.getElementById("editId");
const editJudul = document.getElementById("editJudul");
const editKategori = document.getElementById("editKategori");
const editPrioritas = document.getElementById("editPrioritas");
const editTenggat = document.getElementById("editTenggat");
const galatEditJudul = document.getElementById("galatEditJudul");

/**
 * Menyimpan perubahan ke localStorage dan memperbarui seluruh tampilan.
 */
function segarkanAplikasi() {
  simpanTugas(daftarTugas);
  perbaruiStatistik(daftarTugas);
  renderDaftar(daftarTugas, filterStatus, kataKunci, {
    onToggleSelesai: ubahStatusTugas,
    onBukaEdit: bukaModalEdit,
    onHapus: hapusTugas
  });
}

/**
 * CREATE - Menambahkan tugas baru ke dalam daftar.
 */
function tambahTugas(e) {
  e.preventDefault();
  const judul = inputJudul.value.trim();

  if (!judul) {
    galatJudul.textContent = "Nama tugas wajib diisi.";
    inputJudul.setAttribute("aria-invalid", "true");
    inputJudul.focus();
    return;
  }

  galatJudul.textContent = "";
  inputJudul.setAttribute("aria-invalid", "false");

  const tugasBaru = {
    id: String(Date.now()),
    judul: judul,
    kategori: inputKategori.value,
    prioritas: inputPrioritas.value,
    tenggat: inputTenggat.value,
    selesai: false
  };

  daftarTugas.unshift(tugasBaru);
  formTambah.reset();
  segarkanAplikasi();
}

/**
 * UPDATE (Status) - Menandai tugas sudah dikerjakan atau belum.
 */
function ubahStatusTugas(id) {
  daftarTugas = daftarTugas.map(function (item) {
    if (item.id === id) {
      return Object.assign({}, item, { selesai: !item.selesai });
    }
    return item;
  });
  segarkanAplikasi();
}

/**
 * UPDATE (Detail) - Membuka dialog edit dengan data tugas terpilih.
 */
function bukaModalEdit(item) {
  editId.value = item.id;
  editJudul.value = item.judul;
  editKategori.value = item.kategori;
  editPrioritas.value = item.prioritas;
  editTenggat.value = item.tenggat || "";
  galatEditJudul.textContent = "";
  editJudul.setAttribute("aria-invalid", "false");

  if (typeof dialogEdit.showModal === "function") {
    dialogEdit.showModal();
  }
}

function simpanPerubahanEdit(e) {
  e.preventDefault();
  const judulBaru = editJudul.value.trim();

  if (!judulBaru) {
    galatEditJudul.textContent = "Nama tugas tidak boleh kosong.";
    editJudul.setAttribute("aria-invalid", "true");
    editJudul.focus();
    return;
  }

  const targetId = editId.value;
  daftarTugas = daftarTugas.map(function (item) {
    if (item.id === targetId) {
      return Object.assign({}, item, {
        judul: judulBaru,
        kategori: editKategori.value,
        prioritas: editPrioritas.value,
        tenggat: editTenggat.value
      });
    }
    return item;
  });

  dialogEdit.close();
  segarkanAplikasi();
}

/**
 * DELETE - Menghapus satu tugas atau seluruh tugas yang sudah selesai.
 */
function hapusTugas(id) {
  const target = daftarTugas.find(function (t) { return t.id === id; });
  if (!target) return;

  const yakin = window.confirm("Hapus tugas "" + target.judul + ""?");
  if (!yakin) return;

  daftarTugas = daftarTugas.filter(function (item) {
    return item.id !== id;
  });
  segarkanAplikasi();
}

function hapusSemuaSelesai() {
  const jumlahSelesai = daftarTugas.filter(function (t) { return t.selesai; }).length;
  if (!jumlahSelesai) return;

  const yakin = window.confirm("Hapus " + jumlahSelesai + " tugas yang sudah selesai?");
  if (!yakin) return;

  daftarTugas = daftarTugas.filter(function (item) {
    return !item.selesai;
  });
  segarkanAplikasi();
}

// Inisialisasi event listener
formTambah.addEventListener("submit", tambahTugas);
inputJudul.addEventListener("input", function () {
  if (inputJudul.getAttribute("aria-invalid") === "true" && inputJudul.value.trim()) {
    galatJudul.textContent = "";
    inputJudul.setAttribute("aria-invalid", "false");
  }
});

inputCari.addEventListener("input", function () {
  kataKunci = inputCari.value.trim().toLowerCase();
  renderDaftar(daftarTugas, filterStatus, kataKunci, {
    onToggleSelesai: ubahStatusTugas,
    onBukaEdit: bukaModalEdit,
    onHapus: hapusTugas
  });
});

tombolTab.forEach(function (tab) {
  tab.addEventListener("click", function () {
    tombolTab.forEach(function (t) { t.setAttribute("aria-pressed", "false"); });
    tab.setAttribute("aria-pressed", "true");
    filterStatus = tab.dataset.status;
    renderDaftar(daftarTugas, filterStatus, kataKunci, {
      onToggleSelesai: ubahStatusTugas,
      onBukaEdit: bukaModalEdit,
      onHapus: hapusTugas
    });
  });
});

tombolHapusSelesai.addEventListener("click", hapusSemuaSelesai);
formEdit.addEventListener("submit", simpanPerubahanEdit);
batalEditBtn.addEventListener("click", function () { dialogEdit.close(); });
dialogEdit.addEventListener("click", function (e) {
  if (e.target === dialogEdit) dialogEdit.close();
});

// Render awal saat halaman dibuka
segarkanAplikasi();
