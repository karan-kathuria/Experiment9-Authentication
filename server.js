
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { MongoMemoryServer } = require("mongodb-memory-server");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(express.static("public"));

const User = mongoose.model("User", new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
}));

app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "Please fill in all fields." });

    if (password.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters." });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(409).json({ message: "Email is already registered." });

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashedPassword });

    res.json({ message: "Registration successful. You can now log in." });
  } catch (error) {
    res.status(500).json({ message: "Could not register. Please try again." });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "Incorrect email or password." });

    const token = jwt.sign(
      { userId: user._id, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ message: "Login successful.", token, name: user.name });
  } catch (error) {
    res.status(500).json({ message: "Login failed. Please try again." });
  }
});

function verifyToken(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token)
    return res.status(401).json({ message: "Please log in first." });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ message: "Session expired. Please log in again." });
  }
}

app.get("/profile", verifyToken, (req, res) => {
  res.json({ message: `Welcome, ${req.user.name}!`, name: req.user.name });
});

async function startServer() {
  const mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri(), { dbName: "auth_demo" });

  console.log("Connected to local MongoDB");

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Authentication app running at http://localhost:${PORT}`);
  });
}

startServer().catch(error => {
  console.error("Server startup error:", error.message);
});
