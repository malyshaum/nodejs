const StudentRepository = require("../src/repositories/studentRepository");
const { randomUUID } = require("crypto");
const { logger } = require("../src/logger");

const repo = new StudentRepository();

module.exports = {
  async getAllStudents(req, res) {
    const students = await repo.getAll();
    logger.info("Fetched students", { count: students.length });
    res.json(students);
  },

  async addStudent(req, res) {
    const { name, age, group, userId } = req.body;
    const id = randomUUID();

    const student = await repo.create({ id, name, age, group, userId });
    logger.info("Student created", { id: student.id, userId: student.userId });
    res.status(201).json(student);
  },

  async replaceStudents(req, res) {
    const students = await repo.replaceAll(req.body);
    logger.info("Students replaced", { count: students.length });
    res.json({ message: "Students replaced", students });
  },

  async getStudentById(req, res) {
    const student = await repo.getById(req.params.id);
    if (!student) {
      logger.warn("Student not found", { id: req.params.id });
      return res.status(404).json({ error: "Not found" });
    }
    res.json(student);
  },

  async updateStudent(req, res) {
    const updated = await repo.update(req.params.id, req.body);
    if (!updated) {
      logger.warn("Student not found for update", { id: req.params.id });
      return res.status(404).json({ error: "Not found" });
    }
    logger.info("Student updated", { id: req.params.id });
    res.json(updated);
  },

  async deleteStudent(req, res) {
    const removed = await repo.delete(req.params.id);
    if (!removed) {
      logger.warn("Student not found for delete", { id: req.params.id });
      return res.status(404).json({ error: "Not found" });
    }
    logger.info("Student deleted", { id: req.params.id });
    res.json({ message: "Deleted", removed });
  },

  async getStudentsByGroup(req, res) {
    const students = await repo.getByGroup(Number(req.params.id));
    logger.info("Fetched students by group", { groupId: Number(req.params.id), count: students.length });
    res.json(students);
  },

  async getAverageAge(req, res) {
    const avg = await repo.averageAge();
    logger.info("Average age calculated", { averageAge: avg });
    res.json({ averageAge: avg });
  },
};
