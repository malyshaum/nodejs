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

  test("updateStudent returns null when not found", () => {
    const service = new StudentService([]);
    const updated = service.updateStudent("missing", { age: 30 });
    expect(updated).toBeNull();
  });

  test("removeStudent returns null when not found", () => {
    const service = new StudentService([]);
    const removed = service.removeStudent("missing");
    expect(removed).toBeNull();
  });

  test("replaces students list", () => {
    const service = new StudentService([]);
    service.replaceStudents([
      { id: "1", name: "A", age: 20, group: 1 },
      { id: "2", name: "B", age: 21, group: 2 },
    ]);

    expect(service.getAllStudents()).toHaveLength(2);
    expect(service.getStudentById("2").name).toBe("B");
  });

  test("filters by group", () => {
    const service = new StudentService([
      { id: "1", name: "A", age: 20, group: 1 },
      { id: "2", name: "B", age: 22, group: 2 },
    ]);

    const result = service.getStudentsByGroup(2);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("2");
  });

  test("calculateAverageAge returns 0 on empty list", () => {
    const service = new StudentService([]);
    expect(service.calculateAverageAge()).toBe(0);
  });

  test("calculates average age", () => {
    const service = new StudentService([
      { id: "1", name: "A", age: 20, group: 1 },
      { id: "2", name: "B", age: 22, group: 1 },
    ]);

    expect(service.calculateAverageAge()).toBe(21);
  });
});
