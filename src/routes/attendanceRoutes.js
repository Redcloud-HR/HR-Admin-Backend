const express = require("express");
const router = express.Router();
const auth = require("../middleware/jwtAuth");
const reportController = require("../controller/attendanceController");


// Check-in / Check-out
router.post("/check-in", auth(["employee"]), reportController.checkIn);
router.post("/check-out", auth(["employee"]), reportController.checkOut);

// Attendance report
router.get("/all", auth(["employee"]), reportController.all);

router.get("/dashboard-summary", auth(["employee"]),reportController.dashboardSummary);

router.get(
  "/admin-overall-report",
  auth(["admin", "superadmin"]),
  reportController.adminOverallReport
);

module.exports = router;

