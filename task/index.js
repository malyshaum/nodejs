const Student = require("./models/Student");
const StudentService = require("./services/StudentService");
const FileService = require("./services/FileService");
const Logger = require("./services/Logger");

const args = process.argv;
const verbose = args.includes("--verbose");
const quiet = args.includes("--quiet");
const logger = new Logger(verbose, quiet);

const initialStudents = [
  new Student("1", "John Doe", 20, 2),
  new Student("2", "Jane Smith", 23, 3),
  new Student("3", "Mike Johnson", 18, 2),
];

const studentService = new StudentService(initialStudents);
const fileService = new FileService();

logger.log("All students:", studentService.getAllStudents());

studentService.addStudent("Mikita Malyshey", 21, 1);
logger.log("After adding Mikita:", studentService.getAllStudents());

fileService.saveToJSON(studentService.getAllStudents(), "./students.json");
logger.log("Students saved to students.json");

const loaded = fileService.loadJSON("./students.json");
logger.log("Loaded from file:", loaded);

logger.log("Average age:", studentService.calculateAverageAge());
