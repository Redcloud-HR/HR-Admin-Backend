const Register = require("../model/registerModel");
const bcrypt = require("bcryptjs");
const ExcelJS = require("exceljs");


/* ===================== REGISTER EMPLOYEE ===================== */
const register = async (req, res) => {
  try {
    const data = req.body;

    // 🔥 Parse JSON fields (because coming from FormData)
    if (data.qualification) {
      data.qualification = JSON.parse(data.qualification);
    }

    if (data.experience) {
      data.experience = JSON.parse(data.experience);
    }

    // Check existing user
    const exists = await Register.findOne({
      $or: [{ username: data.username }, { employeeId: data.employeeId }],
    });

    if (exists) {
      return res.status(400).json({ message: "Employee already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // 🔥 Save S3 image URL if uploaded
    if (req.file) {
      data.profileImage = req.file.location;
    }

    const employee = new Register({
      ...data,
      password: hashedPassword,
      status: "pending", 
    });

    await employee.save();

    res.status(201).json({
      message: "Employee registered successfully ",
      employee,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
};


/* ===================== GET EMPLOYEE BY ID ===================== */
const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;

    const employee = await Register.findById(id).select("-password");

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({
      message: "Employee fetched",
      employee,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch employee",
      error: error.message,
    });
  }
};


/* ===================== GET LOGGED-IN EMPLOYEE ===================== */
const getMyProfile = async (req, res) => {
  try {
    const employee = await Register.findById(req.user.id)
      .select("-password");

    if (!employee) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.status(200).json({ employee });

  } catch (error) {
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};


/* ===================== GET ALL EMPLOYEES ===================== */
/* ===================== GET ALL EMPLOYEES (WITH FILTER) ===================== */
const getAllEmployees = async (req, res) => {
  try {
    const { search, date, status } = req.query;

    let filter = { role: "employee" };

    // ✅ Search filter (name OR email)
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { personalmailid: { $regex: search, $options: "i" } },
         { employeeId: { $regex: search, $options: "i" } },   // ✅ Employee ID
    { mobilenumber: { $regex: search, $options: "i" } }, // ✅ Phone number
      ];
    }

    // ✅ Status filter
    if (status && status !== "All") {
      filter.status = status.toLowerCase();
    }

    // ✅ Date filter
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);

      const end = new Date(date);
      end.setHours(23, 59, 59, 999);

      filter.createdAt = { $gte: start, $lte: end };
    }

    const employees = await Register.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Employees fetched successfully",
      employees,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch employees",
      error: error.message,
    });
  }
};

/* ===================== UPDATE EMPLOYEE ===================== */
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };



 
    if (req.file) {
      updateData.profileImage = req.file.location;
    }

  
    if (!updateData.password) {
      delete updateData.password;
    } else {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    const updatedEmployee = await Register.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({
      message: "Employee updated successfully",
      employee: updatedEmployee,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Update failed" });
  }
};


/* ===================== DELETE EMPLOYEE ===================== */
const deleteEmployee = async (req, res) => {
  try {
    const employee = await Register.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    await Register.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Employee deleted successfully",
    });

  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
};


const getPendingEmployees = async (req, res) => {
  try {
    const employees = await Register.find({
      role: "employee",
      status: { $in: ["pending", "rejected"] },  // 🔥 KEY CHANGE
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch pending employees" });
  }
};

const approveEmployee = async (req, res) => {
  try {
    const employee = await Register.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true }
    );

    res.status(200).json({
      message: "Employee approved successfully",
      employee,
    });
  } catch (error) {
    res.status(500).json({ message: "Approval failed" });
  }
};

const rejectEmployee = async (req, res) => {
  try {
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({ message: "Reject reason is required" });
    }

    const employee = await Register.findByIdAndUpdate(
      req.params.id,
      {
        status: "rejected",
        rejectReason: reason,   // ✅ Save reason
      },
      { new: true }
    );

    res.status(200).json({
      message: "Employee rejected successfully",
      employee,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Rejection failed" });
  }
};

/* ===================== DASHBOARD STATS ===================== */
const getDashboardStats = async (req, res) => {
  try {
    const totalEmployees = await Register.countDocuments({
      role: "employee",
    });

    const pendingEmployees = await Register.countDocuments({
      role: "employee",
      status: "pending",
    });

    const approvedEmployees = await Register.countDocuments({
      role: "employee",
      status: "approved",
    });

    const rejectedEmployees = await Register.countDocuments({
      role: "employee",
      status: "rejected",
    });

    const recentEmployees = await Register.find({
      role: "employee",
    })
      .select("-password")
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      totalEmployees,
      pendingEmployees,
      approvedEmployees,
      rejectedEmployees,
      recentEmployees,
    });
  } catch (error) {
    res.status(500).json({
      message: "Dashboard fetch failed",
      error: error.message,
    });
  }
};


/* ===================== EXPORT EMPLOYEES ===================== */
const exportEmployees = async (req, res) => {
  try {
    const { search, date, status } = req.query;

    let filter = { role: "employee" };

    // Search filter
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { personalmailid: { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
        { mobilenumber: { $regex: search, $options: "i" } },
      ];
    }

    // Status filter
    if (status && status !== "All") {
      filter.status = status.toLowerCase();
    }

    // Date filter
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);

      const end = new Date(date);
      end.setHours(23, 59, 59, 999);

      filter.createdAt = { $gte: start, $lte: end };
    }

    const employees = await Register.find(filter).select("-password");

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Employees");

    worksheet.columns = [
      { header: "Employee ID", key: "employeeId", width: 20 },
      { header: "Name", key: "name", width: 25 },
      { header: "Email", key: "email", width: 30 },
      { header: "Mobile", key: "mobile", width: 20 },
      { header: "Department", key: "designation", width: 20 },
      { header: "Status", key: "status", width: 15 },
      { header: "Created Date", key: "createdAt", width: 20 },
    ];

    employees.forEach((emp) => {
      worksheet.addRow({
        employeeId: emp.employeeId,
        name: `${emp.firstName} ${emp.lastName}`,
        email: emp.personalmailid,
        mobile: emp.mobilenumber,
        designation: emp.designation,
        status: emp.status,
        createdAt: emp.createdAt.toISOString().split("T")[0],
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=employees.xlsx"
    );

    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Export failed" });
  }
};


module.exports = {
  register,
  getEmployeeById,
  getMyProfile,
  deleteEmployee,
  getAllEmployees,
  updateEmployee,
  getPendingEmployees,
  rejectEmployee,
  approveEmployee,
  getDashboardStats,
  exportEmployees 

};