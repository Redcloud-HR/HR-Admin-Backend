const ExcelJS = require("exceljs");
const Attendance = require("../model/attendanceModel");

exports.exportExcel = async (req, res) => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Attendance");

  ws.columns = [
    { header: "Employee ID", key: "employeeId" },
    { header: "Date", key: "date" },
    { header: "Check In", key: "in" },
    { header: "Check Out", key: "out" },
    { header: "Hours", key: "hours" },
    { header: "Status", key: "status" },
  ];

  const data = await Attendance.find();

  data.forEach((a) =>
    ws.addRow({
      employeeId: a.employeeId,
      date: a.date,
      in: a.checkInTime,
      out: a.checkOutTime,
      hours: a.productionHours,
      status: a.status,
    })
  );

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader("Content-Disposition", "attachment; filename=attendance.xlsx");

  await wb.xlsx.write(res);
  res.end();
};
