const fs = require("fs");
const os = require("os");
const path = require("path");
const FileService = require("../services/FileService");

describe("FileService", () => {
  test("saveToJSON and loadJSON roundtrip", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "file-service-"));
    const filePath = path.join(dir, "data.json");
    const service = new FileService();

    await service.saveToJSON({ id: 1, name: "Test" }, filePath);
    const data = await service.loadJSON(filePath);

    expect(data).toEqual({ id: 1, name: "Test" });
  });
});
