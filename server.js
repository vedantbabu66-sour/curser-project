const path = require("path");
const { createApp } = require("./src/app");
const { DocumentStore } = require("./src/store");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const DATA_FILE =
  process.env.DATA_FILE || path.join(__dirname, "data", "document.json");

const store = new DocumentStore(DATA_FILE);
const app = createApp(store);

app.listen(PORT, HOST, () => {
  console.log(`Live Markdown Preview running at http://${HOST}:${PORT}`);
});
