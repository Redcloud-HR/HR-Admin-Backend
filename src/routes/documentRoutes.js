const express = require("express");
const router = express.Router();
const upload = require("../middleware/s3Upload");

const {
  uploadDocuments,
  getEmployeeDocuments,
} = require("../controller/documentController");

router.post(
  "/:id",
  upload.fields([
    { name: "offerLetter", maxCount: 1 },
    { name: "form16", maxCount: 1 },
    { name: "relievingLetter", maxCount: 1 },
    { name: "hikeLetter", maxCount: 1 },
     { name: "payslip", maxCount: 1 },
  ]),
  uploadDocuments
);

router.get("/:id", getEmployeeDocuments);

module.exports = router;
