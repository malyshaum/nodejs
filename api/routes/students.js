const express = require("express");
const router = express.Router();
const controller = require("../controllers/studentsController");


router.get("/", controller.getAllStudents);
router.post("/", controller.addStudent);
router.put("/", controller.replaceStudents);

router.get("/group/:id", controller.getStudentsByGroup);
router.get("/average-age", controller.getAverageAge);

router.get("/:id", controller.getStudentById);
router.patch("/:id", controller.updateStudent);
router.delete("/:id", controller.deleteStudent);

router.post("/save", controller.saveStudents);
router.post("/load", controller.loadStudents);

module.exports = router;
