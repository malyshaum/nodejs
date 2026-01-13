const Student = require("../models/Student");

class StudentService {
  constructor(initialStudents = []) {
    this.students = initialStudents;
  }

  getAllStudents() {
    return this.students;
  }

  addStudent(name, age, group) {
    const id = Date.now().toString();
    const student = new Student(id, name, age, group);
    this.students.push(student);
    return student;
  }

  replaceStudents(newStudents) {
    this.students = newStudents.map(
      s => new Student(s.id, s.name, s.age, s.group)
    );
  }

  getStudentById(id) {
    return this.students.find(s => s.id === id);
  }

  updateStudent(id, update) {
    const student = this.getStudentById(id);
    if (!student) return null;
    Object.assign(student, update);
    return student;
  }

  removeStudent(id) {
    const index = this.students.findIndex(s => s.id === id);
    if (index === -1) return null;
    return this.students.splice(index, 1)[0];
  }

  getStudentsByGroup(groupId) {
    return this.students.filter(s => s.group == groupId);
  }

  calculateAverageAge() {
    if (this.students.length === 0) return 0;
    return (
      this.students.reduce((sum, s) => sum + s.age, 0) / this.students.length
    );
  }
}

module.exports = StudentService;
