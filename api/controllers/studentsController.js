const Student = require("../models/Student");
const StudentService = require("../services/StudentService");
const FileService = require("../services/FileService");

const studentService = new StudentService([]);
const fileService = new FileService();

module.exports = {
  getAllStudents(req, res) {
    res.json(studentService.getAllStudents());
  },

  addStudent(req, res) {
    const { name, age, group } = req.body;
    if (!name || !age || !group)
      return res.status(400).json({ error: "Missing fields" });

    const student = studentService.addStudent(name, age, group);
    res.status(201).json(student);
  },

  replaceStudents(req, res) {
    studentService.replaceStudents(req.body);
    res.json({ message: "Students replaced" });
  },

  getStudentById(req, res) {
    const student = studentService.getStudentById(req.params.id);
    if (!student) return res.status(404).json({ error: "Not found" });
    res.json(student);
  },

  updateStudent(req, res) {
    const updated = studentService.updateStudent(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  },

  deleteStudent(req, res) {
    const removed = studentService.removeStudent(req.params.id);
    if (!removed) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted", removed });
  },

  getStudentsByGroup(req, res) {
    res.json(studentService.getStudentsByGroup(req.params.id));
  },

  getAverageAge(req, res) {
    res.json({ averageAge: studentService.calculateAverageAge() });
  },

  async saveStudents(req, res) {
    await fileService.saveToJSON(
      studentService.getAllStudents(),
      "./students.json"
    );
    res.json({ message: "Saved" });
  },

  async loadStudents(req, res) {
    const data = await fileService.loadJSON("./students.json");
    studentService.replaceStudents(data);
    res.json({ message: "Loaded", students: data });
  }
};
