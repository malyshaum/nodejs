const StudentRepository = require("../src/repositories/studentRepository");
const { randomUUID } = require("crypto");

const repo = new StudentRepository();

module.exports = {
  async getAllStudents(req, res) {
    const students = await repo.getAll();
    res.json(students);
  },

  async addStudent(req, res) {
    const { name, age, group, userId } = req.body;
    const id = randomUUID();

    const student = await repo.create({ id, name, age, group, userId });
    res.status(201).json(student);
  },

  async replaceStudents(req, res) {
    const students = await repo.replaceAll(req.body);
    res.json({ message: "Students replaced", students });
  },

  async getStudentById(req, res) {
    const student = await repo.getById(req.params.id);
    if (!student) return res.status(404).json({ error: "Not found" });
    res.json(student);
  },

  async updateStudent(req, res) {
    const updated = await repo.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  },

  async deleteStudent(req, res) {
    const removed = await repo.delete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted", removed });
  },

  async getStudentsByGroup(req, res) {
    const students = await repo.getByGroup(Number(req.params.id));
    res.json(students);
  },

  async getAverageAge(req, res) {
    const avg = await repo.averageAge();
    res.json({ averageAge: avg });
  },
};
