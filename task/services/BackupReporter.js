const fs = require("fs").promises;
const path = require("path");

class BackupReporter {
  constructor(backupDir) {
    this.backupDir = backupDir;
  }

  async generateReport() {
    const files = await fs.readdir(this.backupDir);
    const backupFiles = files.filter(f => f.endsWith(".backup.json"));

    const amount = backupFiles.length;

    const timestamps = backupFiles.map(f => Number(f.split(".")[0]));
    const latestTimestamp = Math.max(...timestamps);
    const latestDate = new Date(latestTimestamp);

    const studentsArrays = await Promise.all(
      backupFiles.map(async (file) => {
        const raw = await fs.readFile(path.join(this.backupDir, file), "utf-8");
        return JSON.parse(raw);
      })
    );

    const idMap = {};

    studentsArrays.forEach(arr => {
      arr.forEach(s => {
        if (!idMap[s.id]) idMap[s.id] = 0;
        idMap[s.id]++;
      });
    });

    const grouped = Object.entries(idMap).map(([id, amount]) => ({
      id,
      amount
    }));

    const avgStudents =
      studentsArrays.reduce((sum, arr) => sum + arr.length, 0) /
      studentsArrays.length;

    return {
      amount,
      latestTimestamp,
      latestDate,
      grouped,
      avgStudents
    };
  }
}

module.exports = BackupReporter;
