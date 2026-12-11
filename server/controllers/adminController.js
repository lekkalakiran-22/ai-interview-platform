const bcrypt = require("bcryptjs");
const User = require("../models/user");
const Interview = require("../models/Interview");
const Resume = require("../models/resume");
const generateToken = require("../utils/generateToken");

const NON_ADMIN_FILTER = {
  $or: [{ isAdmin: false }, { isAdmin: { $exists: false } }],
};

exports.adminLogin = async (req, res, next) => {
  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const admin = await User.findOne({
      email,
      isAdmin: true,
      isDemo: { $ne: true },
    });

    if (!admin) {
      return res.status(400).json({
        success: false,
        message: "Admin not found",
      });
    }

    const match = await bcrypt.compare(password, admin.password);

    if (!match) {
      return res.status(400).json({
        success: false,
        message: "Invalid Password",
      });
    }

    const token = generateToken(admin._id);

    return res.json({
      success: true,
      token,
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        profileImage: admin.profileImage || "",
        isAdmin: Boolean(admin.isAdmin),
      },
    });
  } catch (err) {
    return next(err);
  }
};

exports.getDashboard = async (req, res, next) => {
  try {
    const [totalUsers, blockedUsers, totalInterviews, totalResumes] =
      await Promise.all([
        User.countDocuments(NON_ADMIN_FILTER),
        User.countDocuments({ isBlocked: true }),
        Interview.countDocuments(),
        Resume.countDocuments(),
      ]);

    return res.json({
      success: true,
      totalUsers,
      blockedUsers,
      totalInterviews,
      totalResumes,
    });
  } catch (err) {
    return next(err);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find(NON_ADMIN_FILTER)
      .select("-password")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      users,
    });
  } catch (err) {
    return next(err);
  }
};

exports.blockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isAdmin) {
      return res.status(400).json({
        success: false,
        message: "Cannot block admin",
      });
    }

    user.isBlocked = true;
    await user.save();

    return res.json({
      success: true,
      message: "User blocked successfully",
    });
  } catch (err) {
    return next(err);
  }
};

exports.unblockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.isBlocked = false;
    await user.save();

    return res.json({
      success: true,
      message: "User unblocked successfully",
    });
  } catch (err) {
    return next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isAdmin) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete admin",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    return res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (err) {
    return next(err);
  }
};

exports.getAllInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      interviews,
    });
  } catch (err) {
    return next(err);
  }
};

exports.getInterviewById = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id).populate(
      "user",
      "name email"
    );

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    return res.json({
      success: true,
      interview,
    });
  } catch (err) {
    return next(err);
  }
};

exports.deleteInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    await Interview.findByIdAndDelete(req.params.id);

    return res.json({
      success: true,
      message: "Interview deleted successfully",
    });
  } catch (err) {
    return next(err);
  }
};

exports.getAllResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      resumes,
    });
  } catch (err) {
    return next(err);
  }
};

exports.getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findById(req.params.id).populate(
      "user",
      "name email"
    );

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    return res.json({
      success: true,
      resume,
    });
  } catch (err) {
    return next(err);
  }
};

exports.deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    await Resume.findByIdAndDelete(req.params.id);

    return res.json({
      success: true,
      message: "Resume deleted successfully",
    });
  } catch (err) {
    return next(err);
  }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    const [
      totalUsers,
      blockedUsers,
      totalInterviews,
      totalResumes,
      averageScore,
      averageATS,
    ] = await Promise.all([
      User.countDocuments(NON_ADMIN_FILTER),
      User.countDocuments({ isBlocked: true }),
      Interview.countDocuments(),
      Resume.countDocuments(),
      Interview.aggregate([
        {
          $group: {
            _id: null,
            average: { $avg: "$overallScore" },
          },
        },
      ]),
      Resume.aggregate([
        {
          $group: {
            _id: null,
            average: { $avg: "$atsScore" },
          },
        },
      ]),
    ]);

    return res.json({
      success: true,
      totalUsers,
      blockedUsers,
      totalInterviews,
      totalResumes,
      averageInterviewScore:
        averageScore.length > 0 && averageScore[0].average !== null
          ? averageScore[0].average.toFixed(1)
          : 0,
      averageATSScore:
        averageATS.length > 0 && averageATS[0].average !== null
          ? averageATS[0].average.toFixed(1)
          : 0,
    });
  } catch (err) {
    return next(err);
  }
};

exports.searchUsers = async (req, res, next) => {
  try {
    const rawKeyword =
      typeof req.query.keyword === "string" ? req.query.keyword.trim() : "";
    const keyword = rawKeyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const users = await User.find({
      $and: [
        NON_ADMIN_FILTER,
        {
          $or: [
            { name: { $regex: keyword, $options: "i" } },
            { email: { $regex: keyword, $options: "i" } },
          ],
        },
      ],
    }).select("-password");

    return res.json({
      success: true,
      users,
    });
  } catch (err) {
    return next(err);
  }
};

exports.getUserDetails = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const [interviews, resumes] = await Promise.all([
      Interview.find({ user: user._id }),
      Resume.find({ user: user._id }),
    ]);

    return res.json({
      success: true,
      user,
      interviews,
      resumes,
    });
  } catch (err) {
    return next(err);
  }
};

exports.getAdminProfile = async (req, res, next) => {
  try {
    const admin = await User.findById(req.user._id).select("-password");

    return res.json({
      success: true,
      admin,
    });
  } catch (err) {
    return next(err);
  }
};

exports.updateAdminProfile = async (req, res, next) => {
  try {
    const admin = await User.findById(req.user._id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    if (typeof req.body.name === "string" && req.body.name.trim()) {
      admin.name = req.body.name.trim();
    }

    if (typeof req.body.email === "string" && req.body.email.trim()) {
      admin.email = req.body.email.trim().toLowerCase();
    }

    await admin.save();

    return res.json({
      success: true,
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        profileImage: admin.profileImage || "",
        isAdmin: Boolean(admin.isAdmin),
      },
    });
  } catch (err) {
    return next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const admin = await User.findById(req.user._id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    const match = await bcrypt.compare(currentPassword, admin.password);

    if (!match) {
      return res.status(400).json({
        success: false,
        message: "Current password incorrect",
      });
    }

    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(newPassword, salt);
    await admin.save();

    return res.json({
      success: true,
      message: "Password Updated",
    });
  } catch (err) {
    return next(err);
  }
};