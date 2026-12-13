const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../database");
const { authenticate } = require("../middleware/auth");

const router = express.Router();
const secret = () => process.env.JWT_SECRET || "development_only_change_this_secret";

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: "Name, email and password are required" });
  if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters" });
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = db.prepare("INSERT INTO users (name,email,password,role) VALUES (?,?,?,'user')").run(name.trim(), email.trim().toLowerCase(), hash);
    return res.status(201).json({ message: "User registered successfully", userId: result.lastInsertRowid });
  } catch (error) {
    if (String(error.code).includes("SQLITE_CONSTRAINT")) return res.status(409).json({ message: "Email already exists" });
    return res.status(500).json({ message: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
  const user = db.prepare("SELECT * FROM users WHERE email = ? COLLATE NOCASE").get(email.trim());
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: "Invalid email or password" });
  const token = jwt.sign({ id: user.id }, secret(), { expiresIn: "8h" });
  return res.json({ message: "Login successful", token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

router.get("/me", authenticate, (req, res) => res.json({ user: req.user }));
module.exports = router;
