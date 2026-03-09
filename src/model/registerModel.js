const mongoose = require("mongoose");

const experienceSchema = new mongoose.Schema({
  overallexperience: String,
  previousorgjoining: Number,
  previousorgemployement: String,
  previouscompanyname: String,
  previousdesignation: String
}, { _id: false });

const qualificationSchema = new mongoose.Schema({
  sslcschool: String,
  sslcyearpass: Number,
  hscschoolname: String,
  hscyearpass: Number,
  ugdegree: String,
  ugstream: String,
  ugyearpass: Number,
  ugcgpa: String,
  pgdegree: String,
  pgstream: String,
  pgyearpass: Number,
  pgcgpa: String
}, { _id: false });

const registerSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  // ❗ employeeId only required for admin/employee
  employeeId: { type: String, unique: true, sparse: true },

  salutation: String,
  firstName: String,
  lastName: String,
  gender: String,
  dob: Date,
  age: Number,

  bloodgroup: String,
  martialstatus: String,
  presentaddress: String,
  permanentaddress: String,
  fathername: String,
  mothername: String,

  mobilenumber: String,
  aadharnumber: String,
  pannumber: String,
  uannumber: String,

  personalmailid: String,
  officialmailid: String,
  emergency: String,
  location: String,

  reportingmanager: String,
  designation: String,
  profileImage: String, 

role: {
  type: String,
  enum: ["superadmin", "admin", "employee"],
  required: true,
  lowercase: true,   // 🔥 AUTO CONVERT
  trim: true
},
status: {
  type: String,
  enum: ["pending", "approved", "rejected"],
  default: "pending",
},
rejectReason: {
  type: String,
},

  experience: [experienceSchema],
  qualification: qualificationSchema

}, { timestamps: true });

/* 🔥 IMPORTANT PART
   Only ONE superadmin allowed in entire database
*/
registerSchema.index(
  { role: 1 },
  {
    unique: true,
    partialFilterExpression: { role: "superadmin" }
  }
);

module.exports = mongoose.model("Register", registerSchema);
