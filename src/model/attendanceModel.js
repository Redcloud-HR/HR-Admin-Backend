const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
 employeeId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Register", // ✅ FIX
  required: true
},

  date: { type: String, required: true }, // YYYY-MM-DD
  day: String, // Monday, Tuesday...

  checkInTime: Date,
  checkOutTime: Date,

  workingHours: Number,

  status: {
    type: String,
    enum: ["Present", "Absent", "Half Day", "Late", "Sunday"],
    default: "Absent"
  },

  approved: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

module.exports = mongoose.model("Attendance", attendanceSchema);
