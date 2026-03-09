const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  department: String,
  role: { type: String, default: "employee" },
});

module.exports = mongoose.model("User", userSchema);
