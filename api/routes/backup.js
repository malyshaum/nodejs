const express = require("express");
const router = express.Router();
const controller = require("../controllers/backupController");
const { authenticate } = require("../src/middleware/auth");
const { requireRole } = require("../src/middleware/requireRole");

router.use(authenticate);
router.use(requireRole(["admin"]));

router.post("/start", controller.startBackup);
router.post("/stop", controller.stopBackup);
router.get("/status", controller.getStatus);

module.exports = router;
