const BackupService = require("../services/BackupService");
const StudentService = require("../services/StudentService");

const studentService = new StudentService([]);
const backupService = new BackupService(
  () => studentService.getAllStudents(),
  __dirname + "/../backup",
  3000
);

module.exports = {
  startBackup(req, res) {
    backupService.startBackup();
    res.json({ status: "Backup started" });
  },

  stopBackup(req, res) {
    backupService.stopBackup();
    res.json({ status: "Backup stopped" });
  },

  getStatus(req, res) {
    res.json({ running: backupService.intervalId !== null });
  }
};
