const test = require("node:test");
const assert = require("node:assert/strict");
const os = require("node:os");
const path = require("node:path");
const fs = require("node:fs/promises");
const { buatServer } = require("../src/server");
const { TugasStore } = require("../src/store");

let server;
let base;

test.before(async () => {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), "todo-"));
  server = buatServer(new TugasStore(path.join(folder, "tugas.json")));
  await new Promise((selesai) => server.listen(0, selesai));
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const kirim = (jalur, opsi = {}) => fetch(base + jalur, { headers: { "Content-Type": "application/json" }, ...opsi });
const buat = async (isi) => (await (await kirim("/api/tugas", { method: "POST", body: JSON.stringify(isi) })).json()).data;

test("health check", async () => {
  const res = await kirim("/api/health");
  assert.equal(res.status, 200);
  assert.deepEqual((await res.json()).data, { status: "ok" });
});

test("POST membuat tugas dengan nilai bawaan", async () => {
  const res = await kirim("/api/tugas", { method: "POST", body: JSON.stringify({ judul: "  Belajar Node  " }) });
  assert.equal(res.status, 201);
  const { data } = await res.json();
  assert.equal(data.judul, "Belajar Node");
  assert.equal(data.kategori, "Pribadi");
  assert.equal(data.prioritas, "Sedang");
  assert.equal(data.selesai, false);
});

test("POST menolak data tidak valid dengan rincian galat", async () => {
  const res = await kirim("/api/tugas", { method: "POST", body: JSON.stringify({ judul: "", kategori: "Lain", tenggat: "2026-02-31" }) });
  assert.equal(res.status, 400);
  const { galat } = await res.json();
  assert.equal(galat.kode, "DATA_TIDAK_VALID");
  assert.deepEqual(Object.keys(galat.rincian).sort(), ["judul", "kategori", "tenggat"]);
});

test("POST menolak JSON rusak dan tipe konten salah", async () => {
  assert.equal((await kirim("/api/tugas", { method: "POST", body: "{rusak" })).status, 400);
  assert.equal((await kirim("/api/tugas", { method: "POST", headers: { "Content-Type": "text/plain" }, body: "x" })).status, 415);
});

test("GET daftar mendukung filter status dan pencarian", async () => {
  const a = await buat({ judul: "Cari kata unik zebra" });
  await kirim(`/api/tugas/${a.id}`, { method: "PATCH", body: JSON.stringify({ selesai: true }) });
  const cari = await (await kirim("/api/tugas?q=ZEBRA")).json();
  assert.equal(cari.data.length, 1);
  const selesai = await (await kirim("/api/tugas?status=selesai")).json();
  assert.ok(selesai.data.every((t) => t.selesai));
  assert.equal((await kirim("/api/tugas?status=ngawur")).status, 400);
});

test("PATCH mengubah sebagian data dan memvalidasinya", async () => {
  const t = await buat({ judul: "Ubah aku" });
  const ok = await kirim(`/api/tugas/${t.id}`, { method: "PATCH", body: JSON.stringify({ prioritas: "Tinggi" }) });
  const { data } = await ok.json();
  assert.equal(data.prioritas, "Tinggi");
  assert.equal(data.judul, "Ubah aku");
  assert.equal((await kirim(`/api/tugas/${t.id}`, { method: "PATCH", body: JSON.stringify({ selesai: "ya" }) })).status, 400);
});

test("ID yang tidak ada menghasilkan 404", async () => {
  assert.equal((await kirim("/api/tugas/tidak-ada")).status, 404);
  assert.equal((await kirim("/api/tugas/tidak-ada", { method: "PATCH", body: "{}" })).status, 404);
  assert.equal((await kirim("/api/tugas/tidak-ada", { method: "DELETE" })).status, 404);
});

test("DELETE menghapus satu tugas dengan status 204", async () => {
  const t = await buat({ judul: "Hapus aku" });
  assert.equal((await kirim(`/api/tugas/${t.id}`, { method: "DELETE" })).status, 204);
  assert.equal((await kirim(`/api/tugas/${t.id}`)).status, 404);
});

test("DELETE massal hanya untuk tugas selesai", async () => {
  const t = await buat({ judul: "Selesai lalu dihapus massal" });
  await kirim(`/api/tugas/${t.id}`, { method: "PATCH", body: JSON.stringify({ selesai: true }) });
  const res = await kirim("/api/tugas?status=selesai", { method: "DELETE" });
  assert.ok((await res.json()).data.dihapus >= 1);
  assert.equal((await kirim("/api/tugas", { method: "DELETE" })).status, 400);
});

test("metode tidak dikenal dan alamat tidak dikenal", async () => {
  const res = await kirim("/api/tugas", { method: "PUT", body: "{}" });
  assert.equal(res.status, 405);
  assert.match(res.headers.get("allow"), /POST/);
  assert.equal((await kirim("/api/lain")).status, 404);
});

test("permintaan serentak tidak saling menimpa data", async () => {
  await Promise.all(Array.from({ length: 15 }, (_, i) => buat({ judul: "Serentak " + i })));
  const semua = (await (await kirim("/api/tugas?q=serentak")).json()).data;
  assert.equal(semua.length, 15);
});
