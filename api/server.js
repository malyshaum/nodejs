const express = require("express");
const path = require("path");

const studentsRoutes = require("./routes/students");
const backupRoutes = require("./routes/backup");

const app = express();

app.use(express.json());

app.use(express.static(path.join(__dirname, "../public")));

app.use("/api/students", studentsRoutes);
app.use("/api/backup", backupRoutes);

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`HTTP Server running at http://localhost:${PORT}`);
});
