// galat yang sudah punya kode status HTTP, ditangkap di server.js dan dijadikan respons JSON
class GalatHttp extends Error {
  constructor(status, kode, pesan, rincian = null, header = {}) {
    super(pesan);
    this.status = status;
    this.kode = kode;
    this.rincian = rincian;
    this.header = header;
  }
}

module.exports = { GalatHttp };
