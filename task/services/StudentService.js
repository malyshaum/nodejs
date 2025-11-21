const Student = require("../models/Student");
const EventEmitter = require("events");

class StudentService extends EventEmitter {
  constructor(initialStudents = []) {
    super();
    this.students = initialStudents;
  }

  addStudent(name, age, group) {
    const id = String(Date.now());
    const student = new Student(id, name, age, group);
    this.students.push(student);

    this.emit("student:add", student);
    return student;
  }

  removeStudent(id) {
    const index = this.students.findIndex(s => s.id === id);
    if (index === -1) return null;

    const removed = this.students.splice(index, 1)[0];
    this.emit("student:remove", removed);

    return removed;
  }

  getStudentById(id) {
    const student = this.students.find(s => s.id === id) || null;
    this.emit("student:getById", student);
    return student;
  }

  getStudentsByGroup(group) {
    const filtered = this.students.filter(s => s.group == group);
    this.emit("student:getByGroup", filtered);
    return filtered;
  }

  getAllStudents() {
    this.emit("student:list", this.students);
    return this.students;
  }

  calculateAverageAge() {
    if (this.students.length === 0) return 0;
    const avg = this.students.reduce((sum, s) => sum + s.age, 0) / this.students.length;

    this.emit("student:avgAge", avg);
    return avg;
  }
}

module.exports = StudentService;
