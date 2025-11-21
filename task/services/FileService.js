const fs = require("fs").promises;
const Student = require("../models/Student");

class FileService {
  async saveToJSON(data, filePath) {
    const json = JSON.stringify(data, null, 2);
    await fs.writeFile(filePath, json);
  }

  async loadJSON(filePath) {
    const raw = await fs.readFile(filePath, "utf-8");
    const arr = JSON.parse(raw);

    return arr.map(obj => new Student(obj.id, obj.name, obj.age, obj.group));
  }
}

module.exports = FileService;
