const fs = require("fs");
const Student = require("../models/Student");

class FileService {
  saveToJSON(data, filePath) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  }

  loadJSON(filePath) {
    const raw = fs.readFileSync(filePath, "utf-8");
    const arr = JSON.parse(raw);

    return arr.map(s => new Student(s.id, s.name, s.age, s.group));
  }
}

module.exports = FileService;
