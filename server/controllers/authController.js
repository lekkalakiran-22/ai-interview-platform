const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const generateToken = require("../utils/generateToken");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEMO_EMAIL = (process.env.DEMO_USER_EMAIL || "demo@prepai.dev").trim().toLowerCase();

// Register
exports.register = async (req, res, next) => {
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!name || name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Full name must be at least 2 characters long.",
      });
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please sign in instead.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Registration Successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage || "",
        isAdmin: user.isAdmin || false,
        isDemo: false,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please sign in instead.",
      });
    }
    return next(error);
  }
};

// Login
exports.login = async (req, res, next) => {
  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found with this email address.",
      });
    }

    if (user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Please login through the Admin Portal",
      });
    }

    if (user.isDemo || email === DEMO_EMAIL) {
      return res.status(403).json({
        success: false,
        message: "Please use the Try Demo button to access the demo account.",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Account is suspended. Please contact support.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password. Please try again.",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login Successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage || "",
        isAdmin: user.isAdmin || false,
        isDemo: Boolean(user.isDemo),
      },
    });
  } catch (error) {
    return next(error);
  }
};

// Try Demo Login (Backend-controlled dedicated non-admin demo account)
exports.demoLogin = async (req, res, next) => {
  try {
    let demoUser = await User.findOne({ email: DEMO_EMAIL });

    if (demoUser && demoUser.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Demo login is unavailable for administrator accounts.",
      });
    }

    if (!demoUser) {
      const randomPassword = crypto.randomBytes(32).toString("hex");
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      demoUser = await User.create({
        name: "Demo Candidate",
        email: DEMO_EMAIL,
        password: hashedPassword,
        isAdmin: false,
        isDemo: true,
        isBlocked: false,
      });
    } else if (!demoUser.isDemo || demoUser.isBlocked) {
      demoUser.isDemo = true;
      demoUser.isAdmin = false;
      demoUser.isBlocked = false;
      await demoUser.save();
    }

    const token = generateToken({ id: demoUser._id, isDemo: true }, "1d");

    return res.status(200).json({
      success: true,
      message: "Demo session started",
      token,
      user: {
        _id: demoUser._id,
        name: demoUser.name,
        email: demoUser.email,
        profileImage: demoUser.profileImage || "",
        isAdmin: false,
        isDemo: true,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// Get Logged-in User (req.user is already validated and attached by protect middleware)
exports.getProfile = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    return next(error);
  }
};