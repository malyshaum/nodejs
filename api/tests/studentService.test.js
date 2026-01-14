const StudentService = require("../services/StudentService");

describe("StudentService", () => {
  test("adds and retrieves students", () => {
    const service = new StudentService([]);
    const student = service.addStudent("Alex", 20, 3);

    expect(student.name).toBe("Alex");
    expect(service.getAllStudents()).toHaveLength(1);
    expect(service.getStudentById(student.id)).toEqual(student);
  });

  test("updates and removes students", () => {
    const service = new StudentService([]);
    const student = service.addStudent("Vera", 21, 2);

    const updated = service.updateStudent(student.id, { age: 22 });
    expect(updated.age).toBe(22);

    const removed = service.removeStudent(student.id);
    expect(removed.id).toBe(student.id);
    expect(service.getAllStudents()).toHaveLength(0);
  });

  test("calculates average age", () => {
    const service = new StudentService([
      { id: "1", name: "A", age: 20, group: 1 },
      { id: "2", name: "B", age: 22, group: 1 },
    ]);

    expect(service.calculateAverageAge()).toBe(21);
  });
});
