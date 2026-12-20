// membuat server HTTP, mengurus CORS, pembacaan body JSON, file statis, dan penanganan galat
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { GalatHttp } = require("./galat");
const { tanganiApi } = require("./routes");

const BATAS_BODY = 10 * 1024;
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8"
};

function kirimJson(res, status, isi, header = {}) {
  if (isi === null) {
    res.writeHead(status, header);
    return res.end();
  }
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...header });
  res.end(JSON.stringify(isi));
}

async function bacaBody(req) {
  if (!(req.headers["content-type"] || "").includes("application/json")) {
    throw new GalatHttp(415, "TIPE_TIDAK_DIDUKUNG", "Content-Type harus application/json");
  }
  let ukuran = 0;
  const potongan = [];
  for await (const bagian of req) {
    ukuran += bagian.length;
    if (ukuran > BATAS_BODY) throw new GalatHttp(413, "BODY_TERLALU_BESAR", "Body terlalu besar");
    potongan.push(bagian);
  }
  try {
    return JSON.parse(Buffer.concat(potongan).toString("utf8"));
  } catch {
    throw new GalatHttp(400, "JSON_TIDAK_VALID", "Body bukan JSON yang valid");
  }
}

// menyajikan frontend dari folder proyek supaya satu perintah cukup untuk menjalankan semuanya
async function kirimStatis(res, folder, jalur) {
  const relatif = decodeURIComponent(jalur) === "/" ? "index.html" : decodeURIComponent(jalur).replace(/^\/+/, "");
  const bagian = relatif.split(/[\\/]/);
  const terlarang = bagian.some((b) => b === ".." || b.startsWith(".")) || ["server", "node_modules"].includes(bagian[0]);
  const target = path.join(folder, relatif);
  if (terlarang || !target.startsWith(folder)) throw new GalatHttp(404, "TIDAK_DITEMUKAN", "Halaman tidak ditemukan");
  try {
    const isi = await fs.readFile(target);
    res.writeHead(200, { "Content-Type": MIME[path.extname(target)] || "application/octet-stream" });
    res.end(isi);
  } catch {
    throw new GalatHttp(404, "TIDAK_DITEMUKAN", "Halaman tidak ditemukan");
  }
}

function tanganiGalat(res, galat) {
  if (galat instanceof GalatHttp) {
    return kirimJson(res, galat.status, { galat: { kode: galat.kode, pesan: galat.message, rincian: galat.rincian } }, galat.header);
  }
  console.error(galat);
  kirimJson(res, 500, { galat: { kode: "GALAT_SERVER", pesan: "Terjadi kesalahan di server", rincian: null } });
}

function buatServer(store, { folderStatis = null, asalCors = "*" } = {}) {
  return http.createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", asalCors);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    try {
      const url = new URL(req.url, "http://localhost");
      if (req.method === "OPTIONS") return kirimJson(res, 204, null);
      if (url.pathname.startsWith("/api")) {
        const hasil = await tanganiApi({ method: req.method, url, store, ambilBody: () => bacaBody(req) });
        return kirimJson(res, hasil.status, hasil.status === 204 ? null : { data: hasil.data });
      }
      if (req.method === "GET" && folderStatis) return await kirimStatis(res, folderStatis, url.pathname);
      throw new GalatHttp(404, "TIDAK_DITEMUKAN", "Halaman tidak ditemukan");
    } catch (e) {
      tanganiGalat(res, e);
    }
  });
}

module.exports = { buatServer };
