const BackupService = require("../services/BackupService");
const StudentService = require("../services/StudentService");
const { logger } = require("../src/logger");

const studentService = new StudentService([]);
const backupService = new BackupService(
  () => studentService.getAllStudents(),
  __dirname + "/../backup",
  3000
);

module.exports = {
  startBackup(req, res) {
    backupService.startBackup();
    logger.info("Backup started");
    res.json({ status: "Backup started" });
  },

  stopBackup(req, res) {
    backupService.stopBackup();
    logger.info("Backup stopped");
    res.json({ status: "Backup stopped" });
  },

  getStatus(req, res) {
    res.json({ running: backupService.intervalId !== null });
  }
};
