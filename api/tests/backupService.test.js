const fs = require("fs");
const os = require("os");
const path = require("path");
const BackupService = require("../services/BackupService");

describe("BackupService", () => {
  test("writes backup file", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "backup-test-"));
    const service = new BackupService(() => [{ id: "1" }], dir, 1000);

    await service.writeBackup();

    const files = fs.readdirSync(dir).filter(f => f.endsWith(".backup.json"));
    expect(files.length).toBe(1);

    const content = fs.readFileSync(path.join(dir, files[0]), "utf-8");
    expect(JSON.parse(content)).toEqual([{ id: "1" }]);
  });

  test("throws after too many skipped writes", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "backup-test-"));
    const service = new BackupService(() => [], dir, 1000);

    service.isWriting = true;
    await service.writeBackup();
    await service.writeBackup();

    await expect(service.writeBackup()).rejects.toThrow("Backup blocked for too long.");
  });

  test("startBackup and stopBackup toggle interval", () => {
    jest.useFakeTimers();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "backup-test-"));
    const service = new BackupService(() => [], dir, 1000);

    service.startBackup();
    const firstId = service.intervalId;
    expect(firstId).not.toBeNull();

    service.startBackup();
    expect(service.intervalId).toBe(firstId);

    service.stopBackup();
    expect(service.intervalId).toBeNull();

    jest.useRealTimers();
  });
});
