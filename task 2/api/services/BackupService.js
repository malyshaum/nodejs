const fs = require("fs").promises;
const path = require("path");

class BackupService {
  constructor(getStudentsFn, backupDir, intervalMs) {
    this.getStudentsFn = getStudentsFn;
    this.backupDir = backupDir;
    this.intervalMs = intervalMs;
    this.intervalId = null;
    this.isWriting = false;
    this.skipped = 0;
  }

  startBackup() {
    if (this.intervalId) return;

    this.intervalId = setInterval(() => this.writeBackup(), this.intervalMs);
  }

  stopBackup() {
    clearInterval(this.intervalId);
    this.intervalId = null;
  }

  async writeBackup() {
    if (this.isWriting) {
      this.skipped++;
      if (this.skipped >= 3) throw new Error("Backup blocked for too long.");
      return;
    }

    this.isWriting = true;
    this.skipped = 0;

    try {
      const students = this.getStudentsFn();
      const file = path.join(
        this.backupDir,
        `${Date.now().toString()}.backup.json`
      );
      await fs.writeFile(file, JSON.stringify(students, null, 2));
    } finally {
      this.isWriting = false;
    }
  }
}

module.exports = BackupService;
