const express = require("express");
const router = express.Router();
const controller = require("../controllers/authController");
const {
  validate,
  registerSchema,
  loginSchema,
} = require("../src/validation/authValidation");

router.post("/register", validate(registerSchema), controller.register);
router.post("/login", validate(loginSchema), controller.login);

module.exports = router;
