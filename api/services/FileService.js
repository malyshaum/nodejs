const fs = require("fs").promises;

class FileService {
  async saveToJSON(data, filePath) {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
  }

  async loadJSON(filePath) {
    const content = await fs.readFile(filePath, "utf-8");
    return JSON.parse(content);
  }
}

module.exports = FileService;
