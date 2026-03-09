const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { login } = require("../controller/loginController");
const auth = require("../middleware/jwtAuth");

router.post("/", login);
router.get("/verify", auth(), (req, res) => {
  res.json({ ok: true, user: req.user });
});
router.get("/jwt-check", (req, res) => {
  try {
    const token = jwt.sign(
      { id: "test", username: "jwt-check", role: "test" },
      process.env.JWT_SECRET,
      { expiresIn: "1m" }
    );
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ ok: true, message: "JWT sign & verify working", decoded });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
