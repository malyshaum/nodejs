const fs = require("fs").promises;
const path = require("path");
const EventEmitter = require("events");

class BackupService extends EventEmitter {
  constructor(studentsGetter, backupDir, intervalMs = 5000) {
    super();
    this.getStudents = studentsGetter;
    this.backupDir = backupDir;
    this.intervalMs = intervalMs;

    this.intervalId = null;
    this.isBackupRunning = false;
    this.failedAttempts = 0;
  }

  startBackup() {
    this.intervalId = setInterval(() => this.backupTick(), this.intervalMs);
  }

  async backupTick() {
    if (this.isBackupRunning) {
      this.failedAttempts++;

      if (this.failedAttempts >= 3) {
        this.emit("backup:error", new Error("Backup stuck for 3 intervals"));
      }

      return;
    }

    this.isBackupRunning = true;
    this.failedAttempts = 0;

    try {
      const data = this.getStudents();
      const timestamp = Date.now();
      const filename = `${timestamp}.backup.json`;
      const filepath = path.join(this.backupDir, filename);

      await fs.writeFile(filepath, JSON.stringify(data, null, 2));
      this.emit("backup:done", filename);

    } catch (error) {
      this.emit("backup:error", error);

    } finally {
      this.isBackupRunning = false;
    }
  }

  stopBackup() {
    clearInterval(this.intervalId);
  }
}

module.exports = BackupService;
