// titik masuk server, pengaturan diambil dari environment variable
const path = require("node:path");
const { buatServer } = require("./src/server");
const { TugasStore } = require("./src/store");

const port = Number(process.env.PORT) || 3000;
const berkasData = process.env.DATA_FILE || path.join(__dirname, "data", "tugas.json");

const server = buatServer(new TugasStore(berkasData), {
  folderStatis: path.join(__dirname, ".."),
  asalCors: process.env.CORS_ORIGIN || "*"
});

server.listen(port, () => console.log(`Server jalan di http://localhost:${port}`));
