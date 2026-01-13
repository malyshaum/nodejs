const express = require("express");
const router = express.Router();
const controller = require("../controllers/backupController");

router.post("/start", controller.startBackup);
router.post("/stop", controller.stopBackup);
router.get("/status", controller.getStatus);

module.exports = router;
