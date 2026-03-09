const Register = require("../model/registerModel");
const Admin = require("../model/adminmodel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "Username and password are required"
      });
    }

    // 1️⃣ First check Admin collection
    let user = await Admin.findOne({ username });

    // 2️⃣ If not found, check Employee collection
    if (!user) {
      user = await Register.findOne({ username });
    }

    // 3️⃣ If still not found
    if (!user) {
      return res.status(401).json({
        message: "Invalid username or password"
      });
    }

        if (user.role === "employee" && user.status !== "approved") {
  return res.status(403).json({
    message: "Your account is pending admin approval",
  });
}


    // 4️⃣ Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid username or password"
      });
    }

    // 5️⃣ Generate token
    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username,
        employeeId: user.employeeId || null,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Login failed",
      error: error.message
    });
  }
};

module.exports = { login };
