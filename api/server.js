require("dotenv").config();
const express = require("express");
const path = require("path");
const fs = require("fs");

const studentsRoutes = require("./routes/students");
const backupRoutes = require("./routes/backup");
const authRoutes = require("./routes/auth");

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  console.log("REQ >", req.method, req.path, "Accept:", req.headers.accept || "");
  next();
});

const staticDir = path.join(__dirname, "../public");
console.log("Static dir:", staticDir);
console.log("index.html exists:", fs.existsSync(path.join(staticDir, "index.html")));

app.use(express.static(staticDir));

app.use("/api/auth", authRoutes);
app.use("/api/students", studentsRoutes);
app.use("/api/backup", backupRoutes);

function dumpRouter() {
  const router = app._router || app.router || (app.stack && { stack: app.stack }) || null;
  if (!router || !router.stack) {
    console.log("No router mounted yet");
    return;
  }
  console.log("Router stack (len=%d):", router.stack.length);
  router.stack.forEach((layer, i) => {
    try {
      const layerName = layer.name || "<anonymous>";
      const route = layer.route;
      let desc = "";
      if (route && route.path) {
        desc = Object.keys(route.methods).join(",").toUpperCase() + " " + route.path;
      } else if (layer.regexp) {
        desc = String(layer.regexp);
      }
      console.log(i, layerName, desc);
    } catch (err) {
      console.log(i, "<error reading layer>", err.message);
    }
  });
}
dumpRouter();

app.use((req, res, next) => {
  console.log("---- REQUEST DIAG ----");
  console.log("Path:", req.path, "Method:", req.method);
  const router = app._router || app.router || (app.stack && { stack: app.stack }) || null;
  console.log("Router present:", !!router);
  if (router && router.stack) {
    console.log("Top router entries:");
    router.stack.slice(0, 10).forEach((l, idx) => {
      const r = l.route ? (Object.keys(l.route.methods).join(",").toUpperCase() + " " + l.route.path) : (l.regexp ? String(l.regexp) : "<no-path>");
      console.log("  ", idx, r);
    });
  }
  console.log("----------------------");
  next();
});

app.use((req, res, next) => {
  const indexPath = path.join(staticDir, "index.html");
  if (req.method === "GET" && fs.existsSync(indexPath) && req.accepts("html")) {
    console.log("Fallback -> sendFile index.html for", req.path);
    return res.sendFile(indexPath);
  }
  next();
});

app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({ error: "Internal Server Error", message: err.message });
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => console.log(`HTTP Server running at http://localhost:${PORT}`));
