const express = require("express");
const router = express.Router();
const controller = require("../controllers/studentsController");
const { authenticate } = require("../src/middleware/auth");
const { requireRole } = require("../src/middleware/requireRole");

const {
  validate,
  createStudentSchema,
  patchStudentSchema,
  replaceStudentsSchema,
} = require("../src/validation/studentsValidation");

const readRoles = ["student", "teacher", "admin"];
const writeRoles = ["teacher", "admin"];

router.use(authenticate);

router.get("/", requireRole(readRoles), controller.getAllStudents);
router.post("/", requireRole(writeRoles), validate(createStudentSchema), controller.addStudent);
router.put("/", requireRole(writeRoles), validate(replaceStudentsSchema), controller.replaceStudents);

router.get("/group/:id", requireRole(readRoles), controller.getStudentsByGroup);
router.get("/average-age", requireRole(readRoles), controller.getAverageAge);

router.get("/:id", requireRole(readRoles), controller.getStudentById);
router.patch("/:id", requireRole(writeRoles), validate(patchStudentSchema), controller.updateStudent);
router.delete("/:id", requireRole(writeRoles), controller.deleteStudent);

module.exports = router;
