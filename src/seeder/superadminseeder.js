const bcrypt = require("bcryptjs");
const Register = require("../model/registerModel");

const createSuperAdmin = async () => {
  try {
    const existing = await Register.findOne({ role: "superadmin" });

    if (existing) {
      console.log("ℹ️ Super Admin already exists");
      return;
    }

    const username = process.env.SUPER_ADMIN_USERNAME;
    const password = process.env.SUPER_ADMIN_PASSWORD;
    console.log("ENV USERNAME:", username);
console.log("ENV PASSWORD:", password);


    const hashedPassword = await bcrypt.hash(password, 10);

    await Register.create({
      username,
      password: hashedPassword,
      role: "superadmin",
    });

    console.log("✅ Super Admin created");
  } catch (error) {
    console.error("Seeder Error:", error.message);
  }
};

module.exports = createSuperAdmin;
