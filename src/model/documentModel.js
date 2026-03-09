const mongoose = require("mongoose");

const employeeDocumentSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Register",
      required: true,
      unique: true, 
    },

    offerLetter: {
      type: String,
    },

    form16: {
      type: String,
    },

    relievingLetter: {
      type: String,
    },

    hikeLetter: {
      type: String,
    },
    
    payslip: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("EmployeeDocument", employeeDocumentSchema);
