const Student = require("../models/Student");

class StudentService {
  constructor(initialStudents = []) {
    this.students = initialStudents;
  }

  addStudent(name, age, group) {
    const id = String(Date.now()); 
    const newStudent = new Student(id, name, age, group);
    this.students.push(newStudent);
    return newStudent;
  }

  removeStudent(id) {
    const index = this.students.findIndex(s => s.id === id);
    if (index === -1) return null;

    const removed = this.students[index];
    this.students.splice(index, 1);
    return removed;
  }

  getStudentById(id) {
    return this.students.find(s => s.id === id) || null;
  }

  getStudentsByGroup(group) {
    return this.students.filter(s => s.group == group);
  }

  getAllStudents() {
    return this.students;
  }

  calculateAverageAge() {
    if (this.students.length === 0) return 0;
    const sum = this.students.reduce((acc, s) => acc + s.age, 0);
    return sum / this.students.length;
  }
}

module.exports = StudentService;
