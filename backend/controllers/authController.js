const jwt = require("jsonwebtoken");
const User = require("../models/User");

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      const err = new Error("Name, email, and password are required");
      err.statusCode = 400;
      return next(err);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      const err = new Error("An account with this email already exists");
      err.statusCode = 409;
      return next(err);
    }

    const user = await User.create({ name, email: normalizedEmail, password });
    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const err = new Error("Email and password are required");
      err.statusCode = 400;
      return next(err);
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    console.log("LOGIN EMAIL:", email.trim().toLowerCase(), "| USER FOUND:", Boolean(user));
    if (user) {
      console.log("DB HASH:", user.password?.slice(0, 7), "LEN:", user.password?.length);
      console.log("MATCH:", await user.matchPassword(password));
    }

    if (!user || !(await user.matchPassword(password))) {
      const err = new Error("Invalid email or password");
      err.statusCode = 401;
      return next(err);
    }

    const token = signToken(user._id);

    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
async function getMe(req, res) {
  res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  });
}

module.exports = { register, login, getMe };