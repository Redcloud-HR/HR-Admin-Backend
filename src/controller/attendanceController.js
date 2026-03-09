const Attendance = require("../model/attendanceModel");

const Register = require("../model/registerModel"); // ✅ correct import

/* CHECK-IN */
exports.checkIn = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const employeeId = req.user.id;
    const today = new Date().toISOString().split("T")[0];

    const alreadyChecked = await Attendance.findOne({ employeeId, date: today });
    if (alreadyChecked) {
      return res.status(400).json({ message: "Already checked in" });
    }

    const attendance = new Attendance({
      employeeId,
      date: today,
      department: req.body.department,
      location: req.body.location,
      checkInTime: new Date(),
      status: "Present"
    });

    await attendance.save();

    res.json({
      message: "Check-In success ✅",
      attendance
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.checkOut = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const employeeId = req.user.id;
    const today = new Date().toISOString().split("T")[0];

    console.log("EMPLOYEE ID:", employeeId);
    console.log("DATE:", today);

    const attendance = await Attendance.findOne({ employeeId, date: today });

    console.log("ATTENDANCE FOUND:", attendance);

    // ✅ VERY IMPORTANT
    if (!attendance) {
      return res.status(400).json({
        message: "No check-in found for today. Please check-in first.",
      });
    }

    if (!attendance.checkInTime) {
      return res.status(400).json({
        message: "Check-in time missing",
      });
    }

    if (attendance.checkOutTime) {
      return res.status(400).json({
        message: "Already checked out today",
      });
    }

    const out = new Date();
    const hours = (out - attendance.checkInTime) / 36e5;

    attendance.checkOutTime = out;
    attendance.productionHours = Number(hours.toFixed(2));
    attendance.status = hours < 8 ? "Late" : "Present";

    await attendance.save();

    res.json({
      message: "Check-Out success ✅",
      attendance,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.all = async (req, res) => {
  try {
    console.log("===== ATTENDANCE REPORT API HIT =====");

    const { fromDate, toDate, status, search } = req.query;
    console.log("Query Params:", { fromDate, toDate, status, search });

    if (!req.user) {
      console.log("❌ No user in request (auth middleware issue?)");
      return res.status(401).json({ message: "Unauthorized" });
    }
    console.log("User ID:", req.user.id);

    let query = { employeeId: req.user.id };

    // Date range filter
    if (fromDate && toDate) {
      query.date = { $gte: fromDate, $lte: toDate };
    } else if (fromDate) {
      query.date = { $gte: fromDate };
    } else if (toDate) {
      query.date = { $lte: toDate };
    }
    console.log("Query after date filter:", query);

    // Status filter
    if (status && status !== "All") {
      query.status = status;
    }
    console.log("Query after status filter:", query);

    // Search filter
    if (search) {
      query.$or = [
        { status: { $regex: search, $options: "i" } },
        { date: { $regex: search, $options: "i" } },
      ];
    }
    console.log("Final query object:", query);

    const data = await Attendance.find(query).sort({ date: -1 });
    console.log(`✅ Found ${data.length} records`);

    res.json(data);
  } catch (err) {
    console.error("❌ Error in attendance.all:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

/* ===============================
   ATTENDANCE DASHBOARD SUMMARY
================================= */
exports.dashboardSummary = async (req, res) => {
  try {
    const employeeId = req.user.id;

    const now = new Date();

    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const endOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23, 59, 59
    );

    const records = await Attendance.find({
      employeeId,
      checkInTime: {
        $gte: startOfMonth,
        $lte: endOfMonth,
      },
    });

    const summary = {
      totalDays: records.length,
      present: 0,
      absent: 0,
      late: 0,
      halfDay: 0,
    };

    records.forEach((item) => {
      if (item.status === "Present") summary.present++;
      else if (item.status === "Absent") summary.absent++;
      else if (item.status === "Late") summary.late++;
      else if (item.status === "Half Day") summary.halfDay++;
    });

    res.json(summary);

  } catch (err) {
    res.status(500).json({ message: "Dashboard API Error" });
  }
};




exports.adminOverallReport = async (req, res) => {
  try {
    const { search, status, fromDate, toDate } = req.query;

    let matchStage = {};

    // 📅 Date filter
    if (fromDate && toDate) {
      matchStage.date = {
        $gte: new Date(fromDate),
        $lte: new Date(toDate),
      };
    }

    // 📌 Status filter
    if (status && status !== "All") {
      matchStage.status = status;
    }

    const report = await Attendance.aggregate([
      { $match: matchStage },

      {
        $group: {
          _id: "$employeeId",
          present: {
            $sum: {
              $cond: [{ $eq: ["$status", "Present"] }, 1, 0],
            },
          },
          absent: {
            $sum: {
              $cond: [{ $eq: ["$status", "Absent"] }, 1, 0],
            },
          },
          late: {
            $sum: {
              $cond: [{ $eq: ["$status", "Late"] }, 1, 0],
            },
          },
          halfDay: {
            $sum: {
              $cond: [{ $eq: ["$status", "Half Day"] }, 1, 0],
            },
          },
        },
      },

      {
        $lookup: {
          from: "registers",
          localField: "_id",
          foreignField: "_id",
          as: "employee",
        },
      },

      { $unwind: "$employee" },

      {
        $project: {
          employeeId: "$employee.employeeId",
          name: {
            $concat: ["$employee.firstName", " ", "$employee.lastName"],
          },
          email: "$employee.personalmailid",
          present: 1,
          absent: 1,
          late: 1,
          halfDay: 1,
        },
      },
    ]);

    // 🔎 Search filter (after aggregation)
    let filtered = report;

    if (search) {
      filtered = report.filter((emp) =>
        emp.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    res.json(filtered);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Admin report failed" });
  }
};