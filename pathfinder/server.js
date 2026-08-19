const path = require("path");
const { createApp } = require("./src/app");
const { SessionStore } = require("./src/store");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const DATA_FILE =
  process.env.DATA_FILE || path.join(__dirname, "data", "session.json");

const store = new SessionStore(DATA_FILE);
const app = createApp(store);

app.listen(PORT, HOST, () => {
  console.log(`Pathfinder running at http://${HOST}:${PORT}`);
});
