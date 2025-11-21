const path = require("path");
const Student = require("./models/Student");
const StudentService = require("./services/StudentService");
const FileService = require("./services/FileService");
const BackupService = require("./services/BackupService");
const BackupReporter = require("./services/BackupReporter");
const Logger = require("./services/Logger");

const logger = new Logger(true, false); 

const initialStudents = [
  new Student("1", "John Doe", 20, 2),
  new Student("2", "Jane Smith", 23, 3),
  new Student("3", "Mike Johnson", 18, 2),
];

const studentService = new StudentService(initialStudents);
const fileService = new FileService();

studentService.on("student:add", (s) => logger.log("Added:", s));
studentService.on("student:remove", (s) => logger.log("Removed:", s));
studentService.on("student:list", (list) => logger.log("List:", list));
studentService.on("student:avgAge", (age) => logger.log("Avg Age:", age));

const backupDir = path.join(__dirname, "backup");
const backupService = new BackupService(() => studentService.getAllStudents(), backupDir, 3000);

backupService.on("backup:done", (name) => logger.log("Backup saved:", name));
backupService.on("backup:error", (err) => logger.log("Backup ERROR:", err));

backupService.startBackup();

studentService.addStudent("Mikita Malyshey", 21, 1);
studentService.calculateAverageAge();

setTimeout(async () => {
  const reporter = new BackupReporter(backupDir);
  const report = await reporter.generateReport();
  logger.log("REPORT:", report);

  backupService.stopBackup();
}, 12000);
