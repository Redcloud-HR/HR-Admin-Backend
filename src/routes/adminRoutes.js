const express = require("express");
const router = express.Router();

const {
  createAdmin,
  getAdmins,
  updateAdmin,
  deleteAdmin,
  getMyAdminProfile,

} = require("../controller/adminController");
const upload = require("../middleware/s3Upload");

const auth = require("../middleware/jwtAuth"); // your role middleware

router.get("/me", auth(["superadmin", "admin"]), getMyAdminProfile);


// ✅ Both admin & superadmin can view list
router.get("/list", auth(["superadmin", "admin"]), getAdmins);

// ✅ Only superadmin can create
router.post("/create", auth(["superadmin"]), upload.single("profileImage"), createAdmin);

// ✅ Only superadmin can update
router.post("/update/:id", auth(["superadmin"]),   upload.single("profileImage"),updateAdmin);

// ✅ Only superadmin can delete
router.delete("/delete/:id", auth(["superadmin"]), deleteAdmin);




module.exports = router;
