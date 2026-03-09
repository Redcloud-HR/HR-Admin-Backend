const Admin = require("../model/adminmodel");
const bcrypt = require("bcryptjs");

/* =========================
   CREATE ADMIN (SuperAdmin Only)
========================= */
const createAdmin = async (req, res) => {
  try {
    const { username, email, phone, employeeId, address, pincode, password ,    role,} =
      req.body;
      console.log("Content-Type:", req.headers["content-type"]);
console.log("Body:", req.body);
console.log("File:", req.file);

  const profileImage = req.file ? req.file.location : null;

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await Admin.create({
      username,
      email,
      phone,
      employeeId,
      address,
      pincode,
      password: hashedPassword,
       role: role || "admin",
      createdBy: req.user.id,
      profileImage,
    });

    res.status(201).json({
      message: "Admin created successfully",
      admin,
    });
  } catch (error) {
    res.status(500).json({
      message: "Admin creation failed",
      error: error.message,
    });
  }
};  

/* =========================
   GET ALL ADMINS
========================= */
const getAdmins = async (req, res) => {
  try {
    const admins = await Admin.find().select("-password");

    res.status(200).json(admins);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};




/* =========================
   UPDATE ADMIN (SuperAdmin Only)
========================= */
const updateAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, email, phone, employeeId, address, pincode } = req.body;

    const admin = await Admin.findById(id);

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

 

    admin.username = username || admin.username;
    admin.email = email || admin.email;
    admin.phone = phone || admin.phone;
    admin.employeeId = employeeId || admin.employeeId;
    admin.address = address || admin.address;
    admin.pincode = pincode || admin.pincode;
if (req.file) {
  admin.profileImage = req.file.location;
}

    await admin.save();

    res.status(200).json({
      message: "Admin updated successfully",
      admin,
    });
  } catch (error) {
    res.status(500).json({
      message: "Admin update failed",
      error: error.message,
    });
  }
};

/* =========================
   DELETE ADMIN (SuperAdmin Only)
========================= */
const deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await Admin.findById(id);

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    // ❌ Prevent deleting Super Admin
    if (admin.role === "superadmin") {
      return res.status(400).json({
        message: "Super Admin cannot be deleted",
      });
    }

    await Admin.findByIdAndDelete(id);

    res.status(200).json({
      message: "Admin deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Admin deletion failed",
      error: error.message,
    });
  }
};

/* =========================
   GET LOGGED-IN ADMIN PROFILE
========================= */
const getMyAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select("-password");

    if (!admin) {
      return res.status(404).json({
        message: "Admin not found",
      });
    }

    res.status(200).json({
      success: true,
      admin,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch admin profile",
      error: error.message,
    });
  }
};



module.exports = {
  createAdmin,
  getAdmins,
  updateAdmin,
  deleteAdmin,
    getMyAdminProfile, 
    
};