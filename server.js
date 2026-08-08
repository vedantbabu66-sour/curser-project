const path = require("path");
const { createApp } = require("./src/app");
const { TaskStore } = require("./src/store");

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, "data", "tasks.json");

const store = new TaskStore(DATA_FILE);
const app = createApp(store);

app.listen(PORT, HOST, () => {
  console.log(`Task board server running at http://${HOST}:${PORT}`);
});
