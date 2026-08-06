const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/user");
const Interview = require("../models/Interview");
const Resume = require("../models/resume");


exports.adminLogin = async (req, res) => {
  try {

    const { email, password } = req.body;

    const admin = await User.findOne({
      email,
      isAdmin: true,
    });

    if (!admin) {
      return res.status(400).json({
        success: false,
        message: "Admin not found",
      });
    }

    const match = await bcrypt.compare(
      password,
      admin.password
    );

    if (!match) {
      return res.status(400).json({
        success: false,
        message: "Invalid Password",
      });
    }

    const token = jwt.sign(
      {
        id: admin._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.json({
      success: true,
      token,
      admin,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

exports.getDashboard = async (req, res) => {

  try {

    const totalUsers = await User.countDocuments({
  $or: [
    { isAdmin: false },
    { isAdmin: { $exists: false } }
  ]
});
    const blockedUsers =
      await User.countDocuments({
        isBlocked: true,
      });

    const totalInterviews =
      await Interview.countDocuments();

    const totalResumes =
      await Resume.countDocuments();

    res.json({
      success: true,

      totalUsers,

      blockedUsers,

      totalInterviews,

      totalResumes,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }

};
exports.getUsers = async (req, res) => {
  try {

   const users = await User.find({
  $or: [
    { isAdmin: false },
    { isAdmin: { $exists: false } }
  ]
})
.select("-password")
.sort({ createdAt: -1 });

    res.json({
      success: true,
      users,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};
exports.blockUser = async (req, res) => {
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

    res.json({
      success: true,
      message: "User blocked successfully",
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};
exports.unblockUser = async (req, res) => {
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

    res.json({
      success: true,
      message: "User unblocked successfully",
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};
exports.deleteUser = async (req, res) => {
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

    res.json({
      success: true,
      message: "User deleted successfully",
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};
exports.getAllInterviews = async (req, res) => {
  try {

    const interviews = await Interview.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      interviews,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};
exports.getInterviewById = async (req, res) => {
  try {

    const interview = await Interview.findById(req.params.id)
      .populate("user", "name email");

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    res.json({
      success: true,
      interview,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};
exports.deleteInterview = async (req, res) => {
  try {

    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    await Interview.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Interview deleted successfully",
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};
exports.getAllResumes = async (req, res) => {
  try {

    const resumes = await Resume.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      resumes,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};
exports.getResumeById = async (req, res) => {
  try {

    const resume = await Resume.findById(req.params.id)
      .populate("user", "name email");

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    res.json({
      success: true,
      resume,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};
exports.deleteResume = async (req, res) => {
  try {

    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    await Resume.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Resume deleted successfully",
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

exports.getAnalytics = async (req, res) => {
  try {

    const totalUsers = await User.countDocuments({
  $or: [
    { isAdmin: false },
    { isAdmin: { $exists: false } }
  ]
});

const blockedUsers = await User.countDocuments({
  isBlocked: true
});

    const totalInterviews = await Interview.countDocuments();

    const totalResumes = await Resume.countDocuments();

    const averageScore = await Interview.aggregate([
      {
        $group: {
          _id: null,
          average: {
            $avg: "$overallScore",
          },
        },
      },
    ]);

    const averageATS = await Resume.aggregate([
      {
        $group: {
          _id: null,
          average: {
            $avg: "$atsScore",
          },
        },
      },
    ]);

    res.json({
      success: true,

      totalUsers,

      blockedUsers,

      totalInterviews,

      totalResumes,

      averageInterviewScore:
        averageScore.length > 0
          ? averageScore[0].average.toFixed(1)
          : 0,

      averageATSScore:
        averageATS.length > 0
          ? averageATS[0].average.toFixed(1)
          : 0,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};
exports.searchUsers = async (req, res) => {
  try {

    const keyword = req.query.keyword || "";

   const users = await User.find({
  $and: [
    {
      $or: [
        { isAdmin: false },
        { isAdmin: { $exists: false } }
      ]
    },
    {
      $or: [
        {
          name: {
            $regex: keyword,
            $options: "i",
          },
        },
        {
          email: {
            $regex: keyword,
            $options: "i",
          },
        },
      ],
    },
  ],
}).select("-password");

    res.json({
      success: true,
      users,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};
exports.getUserDetails = async (req, res) => {

  try {

    const user = await User.findById(req.params.id)
      .select("-password");

    if (!user) {

      return res.status(404).json({
        success: false,
        message: "User not found",
      });

    }

    const interviews = await Interview.find({
      user: user._id,
    });

    const resumes = await Resume.find({
      user: user._id,
    });

    res.json({
      success: true,
      user,
      interviews,
      resumes,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }

};
exports.getAdminProfile = async (req, res) => {

  try {

    const admin = await User.findById(req.user._id)
      .select("-password");

    res.json({
      success: true,
      admin,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }

};
exports.updateAdminProfile = async (req, res) => {

  try {

    const admin = await User.findById(req.user._id);

    admin.name = req.body.name || admin.name;

    admin.email = req.body.email || admin.email;

    await admin.save();

    res.json({
      success: true,
      admin,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }

};
exports.changePassword = async (req, res) => {

  try {

    const {
      currentPassword,
      newPassword,
    } = req.body;

    const admin = await User.findById(req.user._id);

    const match = await bcrypt.compare(
      currentPassword,
      admin.password
    );

    if (!match) {

      return res.status(400).json({
        success: false,
        message: "Current password incorrect",
      });

    }

    const salt = await bcrypt.genSalt(10);

    admin.password = await bcrypt.hash(
      newPassword,
      salt
    );

    await admin.save();

    res.json({
      success: true,
      message: "Password Updated",
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }

};