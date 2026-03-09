const EmployeeDocument = require("../model/documentModel");
const Register = require("../model/registerModel");


// ✅ UPLOAD DOCUMENTS
const uploadDocuments = async (req, res) => {
  try {
    const { id } = req.params; // id = EMP001

    // 🔥 Find employee using employeeId (NOT _id)
    const employee = await Register.findOne({ employeeId: id });

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // 🔥 Find document using internal _id
    let document = await EmployeeDocument.findOne({
      employee: employee._id,
    });

    if (!document) {
      document = new EmployeeDocument({
        employee: employee._id,
      });
    }

    if (req.files?.offerLetter) {
      document.offerLetter = req.files.offerLetter[0].location;
    }

    if (req.files?.form16) {
      document.form16 = req.files.form16[0].location;
    }

    if (req.files?.relievingLetter) {
      document.relievingLetter = req.files.relievingLetter[0].location;
    }

    if (req.files?.hikeLetter) {
      document.hikeLetter = req.files.hikeLetter[0].location;
    }

      if (req.files?.payslip) {
      document.payslip = req.files.payslip[0].location;
    }

    await document.save();

    res.status(200).json({
      message: "Documents uploaded successfully",
      data: document,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Upload failed" });
  }
};


// ✅ GET DOCUMENTS
const getEmployeeDocuments = async (req, res) => {
  try {
    const { id } = req.params; // EMP001

    const employee = await Register.findOne({ employeeId: id });

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const documents = await EmployeeDocument.findOne({
      employee: employee._id,
    });

    if (!documents) {
      return res.status(404).json({ message: "No documents found" });
    }

    res.status(200).json({
      message: "Documents fetched",
      data: documents,
    });

  } catch (error) {
    res.status(500).json({ message: "Fetch failed" });
  }
};

module.exports = {
  uploadDocuments,
  getEmployeeDocuments,
};
