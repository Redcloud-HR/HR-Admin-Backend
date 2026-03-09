const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: function () {
        return this.role !== "superadmin";
      },
      unique: true,
      sparse: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: function () {
        return this.role !== "superadmin";
      },
    },

    employeeId: {
      type: String,
      required: function () {
        return this.role !== "superadmin";
      },
      unique: true,
      sparse: true,
    },

    address: {
      type: String,
      required: function () {
        return this.role !== "superadmin";
      },
    },

    pincode: {
      type: String,
      required: function () {
        return this.role !== "superadmin";
      },
    },

    profileImage: {
      type: String,
      default: "",
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["superadmin", "admin"],
      default: "admin",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Admin", adminSchema);