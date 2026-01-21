require("dotenv").config();
const express = require("express");
const path = require("path");
const fs = require("fs");
const swaggerUi = require("swagger-ui-express");
const statusMonitor = require("express-status-monitor");
const compression = require("compression");
const cors = require("cors");

const studentsRoutes = require("./routes/students");
const backupRoutes = require("./routes/backup");
const authRoutes = require("./routes/auth");
const { logger, requestLogger } = require("./src/logger");
const swaggerSpec = require("./src/docs/swagger");
const { authenticate } = require("./src/middleware/auth");
const { requireRole } = require("./src/middleware/requireRole");

const app = express();
app.use(
  cors({
    origin: ["http://localhost:5173"],
    credentials: true,
  })
);
app.use(express.json());
app.use(compression());
app.use(requestLogger);

const monitor = statusMonitor();
app.use(monitor);
app.get("/status", authenticate, requireRole(["admin", "teacher"]), monitor.pageRoute);

const staticDir = path.join(__dirname, "../public");
if (process.env.NODE_ENV !== "test") {
  logger.info("Static dir: %s", staticDir);
  logger.info(
    "index.html exists: %s",
    fs.existsSync(path.join(staticDir, "index.html"))
  );
}
app.use(express.static(staticDir));

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/auth", authRoutes);
app.use("/api/students", studentsRoutes);
app.use("/api/backup", backupRoutes);

app.use((req, res, next) => {
  const indexPath = path.join(staticDir, "index.html");
  if (req.method === "GET" && fs.existsSync(indexPath) && req.accepts("html")) {
    logger.debug("Fallback -> sendFile index.html for %s", req.path);
    return res.sendFile(indexPath);
  }
  next();
});

app.use((err, req, res, next) => {
  logger.error("Server error", { message: err.message, stack: err.stack });
  res.status(500).json({ error: "Internal Server Error", message: err.message });
});

module.exports = app;
