const express = require("express");
const router = express.Router();

const {
  register,
  getMyProfile,
  getAllEmployees,
  updateEmployee,
  deleteEmployee,
  getEmployeeById,
  getPendingEmployees,
  approveEmployee,
  rejectEmployee,
  getDashboardStats,
  exportEmployees
  


} = require("../controller/registerController");
const upload = require("../middleware/s3Upload");

const auth = require("../middleware/jwtAuth");
/* ===================== PUBLIC REGISTER ===================== */
router.post("/register",upload.single("profileImage"), register);

/* ===================== VIEW OWN PROFILE ===================== */
router.get("/me", auth(["employee", "admin", "superadmin"]), getMyProfile);

/* ===================== ADMIN ONLY ===================== */

router.get(
  "/dashboard",
  auth(["admin", "superadmin"]),
  getDashboardStats
);


router.get("/pending", auth(["admin", "superadmin"]), getPendingEmployees);

router.post("/approve/:id", auth(["admin", "superadmin"]), approveEmployee);

router.post("/reject/:id", auth(["admin", "superadmin"]), rejectEmployee);

router.get("/all", auth(["admin", "superadmin"]), getAllEmployees);

router.post("/update/:id", auth(["admin", "superadmin"]),upload.single("profileImage"), updateEmployee);

router.delete("/delete/:id", auth(["admin", "superadmin"]), deleteEmployee);

router.get(
  "/export",
  auth(["admin", "superadmin"]),
  exportEmployees
);

/* ===================== GET BY ID (KEEP LAST ALWAYS) ===================== */
router.get("/:id", auth(["admin", "superadmin", "employee"]), getEmployeeById);



module.exports = router;
